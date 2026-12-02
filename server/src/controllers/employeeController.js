const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticate } = require('../middleware/authMiddleware');

const setupEmployeeRoutes = (app) => {
  // Get personal info for the logged in employee
  app.get('/api/employee/me', authenticate, async (req, res) => {
    try {
      const employee = await prisma.employee.findFirst({
        where: { userId: req.user.id },
        include: {
          candidate: {
            select: {
              name: true,
              position: true,
              pipeline_stage: true,
            }
          },
          user: {
            select: {
              email: true
            }
          }
        }
      });

      if (!employee) {
        return res.status(404).json({ 
          message: 'Employee profile not found',
          user: req.user 
        });
      }

      res.json(employee);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch personal info' });
    }
  });

  // Update contact info (name only for simplicity, as email/password is handled by auth)
  app.patch('/api/employee/me', authenticate, async (req, res) => {
    const { name } = req.body;
    try {
        const employee = await prisma.employee.findUnique({ where: { userId: req.user.id } });
        if (!employee) return res.status(404).json({ error: 'Employee not found' });

        await prisma.candidate.update({
            where: { id: employee.candidateId },
            data: { name }
        });

        res.json({ success: true, message: 'Contact info updated' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update info' });
    }
  });

  // Get personal onboarding status (Checklist)
  app.get('/api/employee/me/onboarding', authenticate, async (req, res) => {
    try {
        const employee = await prisma.employee.findUnique({ where: { userId: req.user.id } });
        if (!employee) return res.status(404).json({ error: 'Employee relation not found' });

        const tasks = await prisma.onboardingTask.findMany({
            where: { candidateId: employee.candidateId },
            orderBy: [{ category: 'asc' }, { createdAt: 'asc' }]
        });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch onboarding tasks' });
    }
  });

  // Get personal documents
  app.get('/api/employee/me/documents', authenticate, async (req, res) => {
    try {
      const employee = await prisma.employee.findUnique({ where: { userId: req.user.id } });
      if (!employee) return res.status(404).json({ error: 'Employee not found' });

      const documents = await prisma.document.findMany({
        where: { candidateId: employee.candidateId },
        orderBy: { createdAt: 'desc' }
      });
      res.json(documents);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch documents' });
    }
  });
};

module.exports = setupEmployeeRoutes;
