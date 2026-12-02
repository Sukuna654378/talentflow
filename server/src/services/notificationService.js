const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class NotificationService {
  /**
   * Create and broadcast a notification
   * @param {string} userId - ID of the user to notify
   * @param {string} type - Event type (e.g., AI_COMPLETE, APPROVAL_NEEDED)
   * @param {string} message - Human-readable alert
   * @param {object} io - Socket.io instance
   */
  async notify(userId, type, message, io) {
    try {
      // 1. Persist to DB
      const notification = await prisma.notification.create({
        data: {
          userId,
          event_type: type,
          message,
          is_read: false
        }
      });

      // 2. Broadcast via Socket.io
      if (io) {
        // Emit to the specific user's room or globally if preferred
        io.emit('new_notification', notification);
        
        // Also show a temporary glass-toast
        io.emit('notification_toast', {
            type: type === 'CRITICAL' ? 'error' : 'info',
            message,
            timestamp: new Date()
        });
      }

      return notification;
    } catch (err) {
      console.error("[Notification Service] Error:", err);
    }
  }

  /**
   * Notify all Admins and HR Directors
   */
  async notifyPrivileged(type, message, io) {
      const users = await prisma.user.findMany({
          where: {
              role: { in: ['ADMIN', 'HR_MANAGER'] }
          }
      });

      for (const user of users) {
          await this.notify(user.id, type, message, io);
      }
  }
}

module.exports = new NotificationService();
