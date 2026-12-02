const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const setupSettingsRoutes = (app, io) => {
  // Get current AI Status
  app.get('/api/settings', async (req, res) => {
    try {
      const settings = await prisma.systemSetting.upsert({
        where: { id: 'singleton' },
        update: {},
        create: { id: 'singleton', ai_enabled: true }
      });
      res.json(settings);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch settings' });
    }
  });

  // Toggle AI Status
  app.post('/api/settings/ai-toggle', async (req, res) => {
    const { enabled } = req.body;
    try {
      const updated = await prisma.systemSetting.update({
        where: { id: 'singleton' },
        data: { ai_enabled: enabled }
      });

      // Broadcast to ALL users
      io.emit('setting_updated', {
        key: 'AI_ENABLED',
        value: enabled,
        message: `AI Mode has been ${enabled ? 'enabled' : 'disabled'} by Admin`
      });

      res.json({ success: true, ai_enabled: updated.ai_enabled });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update settings' });
    }
  });
};

module.exports = setupSettingsRoutes;
