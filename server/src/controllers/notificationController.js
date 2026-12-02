const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticate } = require('../middleware/authMiddleware');

const setupNotificationRoutes = (app) => {
  // Get all notifications for current user
  app.get('/api/notifications', authenticate, async (req, res) => {
    try {
      const notifications = await prisma.notification.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' },
        take: 50
      });
      res.json(notifications);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  });

  // Mark as read
  app.patch('/api/notifications/:id/read', authenticate, async (req, res) => {
    try {
      await prisma.notification.update({
        where: { id: req.params.id },
        data: { is_read: true }
      });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update notification' });
    }
  });

  // Mark ALL as read
  app.patch('/api/notifications/read-all', authenticate, async (req, res) => {
    try {
      await prisma.notification.updateMany({
        where: { userId: req.user.id, is_read: false },
        data: { is_read: true }
      });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update notifications' });
    }
  });

  // Count unread
  app.get('/api/notifications/unread-count', authenticate, async (req, res) => {
    try {
      const count = await prisma.notification.count({
        where: { userId: req.user.id, is_read: false }
      });
      res.json({ count });
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch count' });
    }
  });
};

module.exports = setupNotificationRoutes;
