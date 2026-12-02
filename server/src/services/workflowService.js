const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Workflow Engine for TalentFlow
 * Handles pipeline transitions and automation logic.
 */
class WorkflowService {
  async evaluatePostInterview(candidateId, globalScore) {
    let newStage = 'INTERVIEWED';
    let message = '';
    
    if (globalScore < 40) {
      newStage = 'REJECTED';
      message = `Rejet automatique (Score IA < 40)`;
    } else if (globalScore >= 70) {
      // Stay in INTERVIEWED (Entretien) so HR can manually trigger drafting modal
      newStage = 'INTERVIEWED';
      message = `Excellente évaluation (Score IA >= 70) — Prêt pour élaboration salariale.`;
    } else {
      newStage = 'INTERVIEWED';
      message = `Évaluation soumise — Score : ${globalScore}. Validation RH manuelle requise.`;
    }

    return { newStage, message };
  }

  async processAutomation(candidate, evaluation, appIo) {
    const { newStage, message } = await this.evaluatePostInterview(candidate.id, evaluation.global_score);
    
    // Update Database if stage changed automatically (e.g. to REJECTED)
    if (newStage !== candidate.pipeline_stage) {
        await prisma.candidate.update({
            where: { id: candidate.id },
            data: { pipeline_stage: newStage }
        });

        // Record Audit Log for automation
        await prisma.auditLog.create({
            data: {
                userId: 'SYSTEM_AI',
                action: `AUTO_MOVE_TO_${newStage}`,
                entity: `Candidate:${candidate.id}`
            }
        });
    }

    console.log(`[Workflow] ${message}`);

    // Update real-time via Toast
    if (appIo) {
        appIo.emit('notification_toast', {
           candidateName: candidate.name,
           message,
           type: newStage === 'REJECTED' ? 'error' : (evaluation.global_score >= 70 ? 'info' : 'success'),
           timestamp: new Date()
        });

        // Broadcast Pipeline Update if changed
        if (newStage !== candidate.pipeline_stage) {
            appIo.emit('pipeline_updated', { id: candidate.id, newStage });
        }
    }

    return { newStage, message };
  }
}

module.exports = new WorkflowService();
