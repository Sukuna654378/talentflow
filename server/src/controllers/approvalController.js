const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticate } = require('../middleware/authMiddleware');
const documentService = require('../services/documentService');
const onboardingService = require('../services/onboardingService');

const aiService = require('../services/aiService');

const setupApprovalRoutes = (app) => {
  // GET AI Justification for a salary draft
  app.post('/api/approvals/:candidateId/justify', authenticate, async (req, res) => {
    const { candidateId } = req.params;
    const salaryData = req.body;
    
    try {
      const candidate = await prisma.candidate.findUnique({ where: { id: candidateId } });
      if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

      const justification = await aiService.generateApprovalJustification(candidate, salaryData);
      res.json(justification);
    } catch (err) {
      res.status(500).json({ error: 'Failed to generate AI justification' });
    }
  });

  // Get all pending approval requests
  app.get('/api/approvals', authenticate, async (req, res) => {
    try {
      const approvals = await prisma.approvalRequest.findMany({
        where: { decision: 'PENDING' },
        include: {
          candidate: {
            select: { name: true, position: true, ai_score: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      res.json(approvals);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch approvals' });
    }
  });

  // Save/Update draft salary data
  app.post('/api/approvals/:candidateId/draft', authenticate, async (req, res) => {
    const { candidateId } = req.params;
    const d = req.body;

    // Helper: safely parse a date-only string to full ISO-8601
    const toISO = (val) => {
      if (!val) return undefined;
      const parsed = new Date(val);
      return isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
    };

    // Helper: consistently cast strings to floats preventing Prisma type errors
    const toFloat = (val) => parseFloat(val) || 0;

    // Explicit mapping — frontend field → Prisma schema field.
    // Only known fields are passed to Prisma; unknown keys are silently dropped.
    const payload = {
      // Section 1: General Info (Editable)
      family_status:     d.family_status    ?? undefined,
      dependents:        d.dependents !== undefined ? parseInt(d.dependents) || 0 : undefined,

      // Section 0: Nature & Budget
      nature_demande:    d.nature_demande   ?? 'Recrutement',
      is_budgeted:       d.is_budgeted === true || d.is_budgeted === "true",
      application_date:  toISO(d.application_date),

      // Section 2: Organisational
      site:              d.site             ?? undefined,
      entity:            d.entity           ?? undefined,
      function:          d.function         ?? undefined,
      reference_job:     d.reference_job    ?? undefined,
      pay_type:          d.pay_type         ?? 'Mensuel',
      grade:             d.grade            ?? undefined,

      // Section 3: Salary breakdown
      base_salary:       toFloat(d.base_salary),
      seniority_bonus:   toFloat(d.seniority_bonus),
      indem_repres:      toFloat(d.indem_repres),
      indem_panier:      toFloat(d.indem_panier),
      indem_gsm:         toFloat(d.indem_gsm),
      indem_transport:   toFloat(d.indem_transport),
      indem_caisse_r:    toFloat(d.indem_caisse_r),
      indem_caisse_d:    toFloat(d.indem_caisse_d),
      indem_speciale:    toFloat(d.indem_speciale),
      prime_loyer:       toFloat(d.prime_loyer),
      prime_encadr:      toFloat(d.prime_encadr),
      prime_speciale:    toFloat(d.prime_speciale),
      gross_monthly:     toFloat(d.gross_monthly),
      net_monthly:       toFloat(d.net_monthly),
      net_variation:     toFloat(d.net_variation),

      // Section 4: Benefits
      prime_eid:         toFloat(d.prime_eid),
      prime_scolarite:   toFloat(d.prime_scolarite),
      is_transport_pers: d.is_transport_pers === true || d.is_transport_pers === "true",
      indem_km:          toFloat(d.indem_km),
      is_vehicule:       d.is_vehicule === true || d.is_vehicule === "true",
      fuel_card:         toFloat(d.fuel_card),
      cimr_rate:         toFloat(d.cimr_rate),

      // Section 5: Positioning
      sag:               toFloat(d.sag),
      target_salary:     toFloat(d.target_salary),
      grid_comp_sag:     toFloat(d.grid_comp_sag ?? d.grid_comp),
      annual_var_real:   toFloat(d.annual_var_real),
      sat:               toFloat(d.sat),
      grid_comp_sat:     toFloat(d.grid_comp_sat ?? d.grid_comp),

      // Section 6: Comments
      comments:          d.comments ?? undefined,
    };

    // Remove undefined values so Prisma uses its schema defaults
    const cleanPayload = Object.fromEntries(
      Object.entries(payload).filter(([, v]) => v !== undefined)
    );

    try {
      // 1. Update Candidate specific demographics dynamically if provided
      if (d.date_naissance) {
        await prisma.candidate.update({
          where: { id: candidateId },
          data: { date_naissance: toISO(d.date_naissance) }
        });
      }

      let approval = await prisma.approvalRequest.findFirst({
        where: { candidateId }
      });

      if (approval) {
        approval = await prisma.approvalRequest.update({
          where: { id: approval.id },
          data: cleanPayload
        });
      } else {
        approval = await prisma.approvalRequest.create({
          data: {
            candidateId,
            ...cleanPayload,
            decision: 'PENDING'
          }
        });
      }
      res.json({ success: true, approval });
    } catch (err) {
      console.error('[ApprovalController] Draft save failed:', err);
      res.status(500).json({ error: 'Failed to save draft', detail: err.message });
    }
  });

  // Final Sign & Hire
  app.post('/api/approvals/:id/sign', authenticate, async (req, res) => {
    const { id } = req.params;
    const approverName = req.user.name;

    try {
      const approval = await prisma.approvalRequest.update({
        where: { id },
        data: { 
          decision: 'APPROVED',
          signatures: {
             hr_manager: { name: approverName, date: new Date() }
          }
        },
        include: { candidate: true }
      });

      // 1. Move Candidate to APPROVED (Onboarding Starts)
      await prisma.candidate.update({
        where: { id: approval.candidateId },
        data: { pipeline_stage: 'APPROVED' }
      });

      // 1b. Initiate Onboarding Checklist
      // Use application_date as a proxy for hire_date if hire_date is not explicitly stored in approvalRequest yet
      await onboardingService.initiateOnboarding(approval.candidateId, approval.application_date);

      // 2. Generate Official PDF
      const doc = await documentService.generateHRPDF(approval.candidate, approval);
      
      // 3. Notify Recruiter
      const io = app.get('io');
      io.emit('notification_toast', {
          candidateName: approval.candidate.name,
          message: `Approval signed! Onboarding started.`,
          type: 'success'
      });
      
      // Notify HR Specifically
      io.emit('onboarding_started', {
          candidateId: approval.candidateId,
          candidateName: approval.candidate.name
      });

      res.json({ success: true, document: doc });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to sign approval' });
    }
  });
};

module.exports = setupApprovalRoutes;
