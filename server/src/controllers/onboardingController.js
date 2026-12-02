const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const bcrypt = require('bcryptjs');
const { authenticate } = require('../middleware/authMiddleware');

const setupOnboardingRoutes = (app) => {
  // GET /api/onboarding -> List all candidates in onboarding pipeline (APPROVED)
  app.get('/api/onboarding', authenticate, async (req, res) => {
    try {
      const candidates = await prisma.candidate.findMany({
        where: { pipeline_stage: 'APPROVED' },
        include: {
          onboarding_tasks: true,
          approval_requests: {
            take: 1,
            orderBy: { createdAt: 'desc' }
          }
        },
        orderBy: { updatedAt: 'desc' }
      });

      // Calculate progress and overdue count for each candidate
      const enriched = candidates.map(c => {
        const total = c.onboarding_tasks.length;
        const done = c.onboarding_tasks.filter(t => t.status === 'DONE').length;
        const overdue = c.onboarding_tasks.filter(t => 
           t.status !== 'DONE' && t.due_date && new Date(t.due_date) < new Date()
        ).length;

        return {
          ...c,
          progress: total > 0 ? Math.round((done / total) * 100) : 0,
          overdueCount: overdue,
          hireDate: c.approval_requests[0]?.application_date || c.createdAt
        };
      });

      res.json(enriched);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch onboarding pipeline' });
    }
  });

  // GET /api/onboarding/:candidateId -> Get checklist for a specific candidate
  app.get('/api/onboarding/:candidateId', authenticate, async (req, res) => {
    try {
      const tasks = await prisma.onboardingTask.findMany({
        where: { candidateId: req.params.candidateId },
        orderBy: [{ category: 'asc' }, { createdAt: 'asc' }]
      });

      // Mark overdue status in response
      const enriched = tasks.map(t => ({
        ...t,
        isOverdue: t.status !== 'DONE' && t.due_date && new Date(t.due_date) < new Date()
      }));

      res.json(enriched);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch candidate checklist' });
    }
  });

  // PATCH /api/onboarding/:candidateId/task/:taskId -> Update task status/notes/assigned_to
  app.patch('/api/onboarding/:candidateId/task/:taskId', authenticate, async (req, res) => {
    const { taskId } = req.params;
    const { status, notes, assigned_to, due_date } = req.body;

    try {
      const updated = await prisma.onboardingTask.update({
        where: { id: taskId },
        data: {
          status,
          notes,
          assigned_to,
          due_date: due_date ? new Date(due_date) : undefined,
          completed_at: status === 'DONE' ? new Date() : null
        }
      });

      const io = app.get('io');
      if (io) {
          io.emit('onboarding_task_updated', { taskId, status, candidateId: req.params.candidateId });
          
          // Check if all tasks are now done
          const allTasks = await prisma.onboardingTask.findMany({ where: { candidateId: req.params.candidateId } });
          const doneTasks = allTasks.filter(t => t.status === 'DONE').length;
          if (doneTasks === allTasks.length && allTasks.length > 0) {
              const candidate = await prisma.candidate.findUnique({ where: { id: req.params.candidateId } });
              io.emit('notification_toast', {
                  type: 'success',
                  candidateName: candidate?.name,
                  message: 'Onboarding complete — Ready to convert to Employee'
              });
          }
      }

      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: 'Failed to update task' });
    }
  });

  // POST /api/onboarding/:candidateId/complete -> Mark onboarding as complete and create Employee record
  app.post('/api/onboarding/:candidateId/complete', authenticate, async (req, res) => {
    const { candidateId } = req.params;

    try {
      const candidate = await prisma.candidate.findUnique({
        where: { id: candidateId },
        include: { 
            approval_requests: { take: 1, orderBy: { createdAt: 'desc' } }
        }
      });

      if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
      const approval = candidate.approval_requests[0];

      // 1. Create User account for Employee
      const hashedPassword = await bcrypt.hash('Welcome2026!', 10);
      
      // Check if user already exists (might happen in demo runs)
      let user = await prisma.user.findUnique({ where: { email: candidate.email || `${candidateId}@talentflow.com` } });
      if (!user) {
        user = await prisma.user.create({
          data: {
            email: candidate.email || `${candidateId}@talentflow.com`,
            password: hashedPassword,
            name: candidate.name,
            role: 'EMPLOYEE'
          }
        });
      }

      // 2. Create Employee record
      const employee = await prisma.employee.create({
        data: {
          userId: user.id,
          candidateId: candidate.id,
          department: approval?.entity || 'Default',
          grade: approval?.grade || 'G1',
          salary: approval?.base_salary || 0,
          hire_date: approval?.application_date || new Date(),
          performance_score: 2,
          potential_score: 2,
          turnover_risk_score: 15,
          ai_trajectory: 'New Joiner'
        }
      });

      // 3. Update Candidate stage
      await prisma.candidate.update({
        where: { id: candidateId },
        data: { pipeline_stage: 'EMPLOYEE' }
      });

      // 4. Send "Welcome Email" (Simulated)
      console.log('---------------------------------------------------------');
      console.log(`[EMAIL SENDING SIMULATION] To: ${user.email}`);
      console.log('Subject: Welcome to TalentFlow! Your Account is Ready');
      console.log(`Hello ${user.name},`);
      console.log('Welcome to the company! Your portal access has been granted.');
      console.log(`Email: ${user.email}`);
      console.log('Temporary password: Welcome2026!');
      console.log('Please change your password on your first login.');
      console.log('---------------------------------------------------------');

      // 5. Notifications
      const io = app.get('io');
      if (io) {
          io.emit('notification_toast', {
              type: 'info',
              candidateName: candidate.name,
              message: 'Onboarding Finalized. Employee account created.'
          });
          io.emit('employee_converted', { candidateId, userId: user.id });
      }

      res.json({ success: true, employee, userId: user.id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to complete onboarding conversion' });
    }
  });
};

module.exports = setupOnboardingRoutes;
