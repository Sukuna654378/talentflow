const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticate } = require('../middleware/authMiddleware');

const aiService = require('../services/aiService');

const setupEvaluationRoutes = (app) => {
  // GET AI Insight for a specific candidate - Used by Evaluation Modal
  app.get('/api/evaluations/:id/insight', authenticate, async (req, res) => {
    const { id } = req.params;
    try {
      const candidate = await prisma.candidate.findUnique({ where: { id } });
      if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

      // If they already have an evaluation, use those scores for higher fidelity insight
      const lastEval = await prisma.evaluation.findFirst({
          where: { candidateId: id },
          orderBy: { createdAt: 'desc' }
      });

      const scores = lastEval ? {
          technical: lastEval.criteria_technical,
          communication: lastEval.criteria_communication,
          cultural: lastEval.criteria_cultural,
          experience: lastEval.criteria_experience,
          motivation: lastEval.criteria_motivation
      } : { technical: 3, communication: 3, cultural: 3, experience: 3, motivation: 3 };

      const insight = await aiService.generateEvaluationInsight(candidate, scores);
      res.json(insight);
    } catch (err) {
      res.status(500).json({ error: 'Failed to generate AI insight' });
    }
  });

  // Get all evaluations with candidate info
};

module.exports = setupEvaluationRoutes;
