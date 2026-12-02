const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeStage } = require('../middleware/rbac');
const aiService = require('../services/aiService');
const riskService = require('../services/riskService');
const workflowService = require('../services/workflowService');
const pdfService = require('../services/pdfService');
const documentService = require('../services/documentService');
const { candidateQueue } = require('../jobs/queues');

const setupCandidateRoutes = (app) => {
  // PUBLIC Route - Candidate Apply Form
  app.post('/api/candidates/apply', async (req, res) => {
    const { 
      name, email, phone, position, cv_text, 
      years_of_experience, current_salary, expected_salary, 
      availability_date, date_naissance, family_status, dependents 
    } = req.body;

    if (!name || !email || !position || !cv_text) {
        return res.status(400).json({ error: 'Le nom, l\'email, le poste et le CV sont obligatoires.' });
    }

    try {
      // 1. Duplicate Check
      const existing = await prisma.candidate.findUnique({ where: { email } });
      if (existing) {
          return res.status(409).json({ error: 'Ce candidat a déjà postulé. Nous vous contacterons bientôt.' });
      }

      // 2. Create Candidate
      const candidate = await prisma.candidate.create({
        data: {
          name,
          email,
          phone,
          position,
          cv_text,
          years_of_experience: parseInt(years_of_experience) || 0,
          current_salary: parseFloat(current_salary) || 0,
          expected_salary: parseFloat(expected_salary) || 0,
          availability_date: availability_date ? new Date(availability_date) : null,
          date_naissance: date_naissance ? new Date(date_naissance) : null,
          family_status,
          dependents: parseInt(dependents) || 0,
          pipeline_stage: 'APPLIED'
        }
      });
      
      // 3. Enqueue AI CV Parsing
      await candidateQueue.add('analyze-candidate', { 
        candidateId: candidate.id,
        text: cv_text
      });

      // 4. Broadcast Real-time event
      const io = app.get('io');
      if (io) {
          io.emit('new_candidate_applied', { candidate });
      }

      res.status(201).json({ success: true, candidate });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Échec de la soumission de la candidature' });
    }
  });

  // Keep compatibility for old route
  app.post('/api/apply', (req, res) => res.redirect(307, '/api/candidates/apply'));

  // Get all candidates (Real Prisma)
  app.get('/api/candidates', authenticate, async (req, res) => {
    try {
      const candidates = await prisma.candidate.findMany({
        orderBy: { createdAt: 'desc' }
      });
      res.json(candidates);
    } catch (err) {
      res.status(500).json({ error: 'Échec de la récupération des candidats' });
    }
  });

  // Create candidate & Enqueue AI Analysis
  app.post('/api/candidates', authenticate, async (req, res) => {
    const { name, position, cv_text } = req.body;
    try {
      const candidate = await prisma.candidate.create({
        data: {
          name,
          position,
          cv_text,
          pipeline_stage: 'APPLIED'
        }
      });

      // Hand off to the AI Worker
      await candidateQueue.add('analyze-candidate', { 
        candidateId: candidate.id,
        text: cv_text
      });

      res.status(202).json({ 
        success: true, 
        message: 'Candidat créé. L\'IA analyse en arrière-plan.',
        candidate 
      });

    } catch (err) {
      res.status(500).json({ error: 'Failed to create candidate' });
    }
  });

  // Update pipeline stage with RBAC & REAL DB persistence
  app.patch('/api/candidates/:id/stage', authenticate, authorizeStage, async (req, res) => {
    const { id } = req.params;
    const { newStage } = req.body;
    
    try {
      const updated = await prisma.candidate.update({
        where: { id },
        data: { pipeline_stage: newStage }
      });

      // Record Audit Log
      await prisma.auditLog.create({
          data: {
              userId: req.user.id,
              action: `MOVE_TO_${newStage}`,
              entity: `Candidate:${id}`
          }
      });

      const io = app.get('io');
      io.emit('pipeline_updated', { id, newStage });

      res.json({ success: true, candidate: updated });
    } catch (err) {
      res.status(500).json({ error: 'Échec de la transition d\'étape' });
    }
  });

  // Submit Evaluation (Real Prisma)
  app.post('/api/candidates/:id/evaluate', authenticate, async (req, res) => {
    const { id } = req.params;
    const { evaluationData, scores } = req.body;
    
    try {
      const evaluation = await prisma.evaluation.create({
        data: {
          candidateId: id,
          criteria_technical: scores.technical,
          criteria_communication: scores.communication,
          criteria_cultural: scores.cultural,
          criteria_experience: scores.experience,
          criteria_motivation: scores.motivation,
          global_score: scores.global,
          ai_summary: evaluationData.summary
        }
      });

      // Update candidate with behavioral results if processed
      const updatedCandidate = await prisma.candidate.update({
          where: { id },
          data: { behavioral_score: scores.global }
      });

      // 4. Trigger Automated Workflow (70/40 Logic)
      const io = app.get('io');
      await workflowService.processAutomation(updatedCandidate, { global_score: scores.global }, io);

      res.json({ success: true, evaluation, candidate: updatedCandidate });
    } catch (err) {
      res.status(500).json({ error: 'Échec de l\'enregistrement de l\'évaluation' });
    }
  });

  // Generate HR Approval PDF (Real Prisma Implementation)
  app.post('/api/approvals/generate', authenticate, async (req, res) => {
    const { candidateId, draftData } = req.body;
    
    try {
      const candidate = await prisma.candidate.findUnique({ where: { id: candidateId }});
      if (!candidate) return res.status(404).json({ error: 'Candidat non trouvé' });

      // Generate HTML Template
      const htmlContent = documentService.generateAutoNejmaTemplate(candidate, draftData);
      
      // Generate Real PDF via Puppeteer
      const filename = `approval_${candidateId}_${Date.now()}.pdf`;
      const filePath = await pdfService.generatePdf(htmlContent, filename);
      
      // Save Document record
      await prisma.document.create({
          data: {
              candidateId,
              type: 'HR_APPROVAL',
              html_content: htmlContent,
              file_path: filename
          }
      });

      const io = app.get('io');
      io.emit('notification_toast', {
        type: 'success',
        candidateName: candidate.name,
        message: 'Le document d\'approbation RH haute fidélité a été généré et est prêt pour le téléchargement.'
      });

      res.json({ 
        success: true, 
        filePath: `/storage/docs/${filename}`, 
        htmlContent 
      });
    } catch (error) {
      res.status(500).json({ error: 'Échec de la génération du PDF' });
    }
  });
};

module.exports = setupCandidateRoutes;

module.exports = setupCandidateRoutes;
