const { Worker } = require('bullmq');
const { PrismaClient } = require('@prisma/client');
const redisClient = require('../config/redis');
const aiService = require('../services/aiService');
const notificationService = require('../services/notificationService');

const prisma = new PrismaClient();

/**
 * TalentFlow Background Worker
 * Processes long-running AI tasks and automates workflows.
 */
const startWorker = (io) => {
  const worker = new Worker('candidates', async (job) => {
    const { candidateId, text } = job.data;
    console.log(`[Worker] Started processing Job:${job.id} for Candidate:${candidateId}`);

    try {
      // 1. Perform Real Mistral AI Analysis with Retry Policy
      let analysis;
      try {
        analysis = await aiService.analyzeCV(text);
      } catch (aiErr) {
        if (job.attemptsMade >= 3) {
          console.warn(`[Worker] Mistral API failed 3 times for Candidate:${candidateId}. Falling back to Mock Analysis.`);
          analysis = {
            score: 55, // Conservative fallback
            summary: "Analysis failed after 3 retries. System providing conservative benchmark score."
          };
        } else {
          throw aiErr; // Bubble up for BullMQ to retry
        }
      }
      
      console.log(`[Worker] AI Score for ${candidateId}: ${analysis.score}`);

      console.log(`[Worker] AI Score for ${candidateId}: ${analysis.score}`);

      // 2. Persist AI results to PostgreSQL WITHOUT changing the pipeline stage
      const updated = await prisma.candidate.update({
        where: { id: candidateId },
        data: {
          ai_score: analysis.score,
          chatbot_summary: analysis.summary
        }
      });

      // 3. Create Audit Log for AI Analysis
      await prisma.auditLog.create({
          data: {
              userId: 'system',
              action: 'AI_ANALYSIS_COMPLETED',
              entity: `Candidate:${candidateId}`
          }
      });

      // 4. Broadcast Success via Socket.io
      if (io) {
        io.emit('ai_analysis_complete', {
          id: candidateId,
          score: analysis.score,
          newStage: updated.pipeline_stage,
          message: `AI CV Score computed for ${updated.name}: ${analysis.score}/100`
        });

        // Notify Admins/HR
        await notificationService.notifyPrivileged(
            'AI_COMPLETE',
            `AI CV Score computed for ${updated.name}: ${analysis.score}/100`,
            io
        );
      }

    } catch (err) {
      console.error(`[Worker] Failed Job:${job.id} -`, err);
      throw err;
    }
  }, {
    connection: redisClient
  });

  worker.on('completed', (job) => {
    console.log(`[Worker] Job:${job.id} has been successfully processed.`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[Worker] Job:${job.id} failed with error: ${err.message}`);
  });

  console.log("👷 Candidate Worker initialized and listening for jobs...");
  return worker;
};

module.exports = { startWorker };
