const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'talentflow_super_secret_key';

const setupAuthRoutes = (app) => {
  // Login Endpoint
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    
    try {
      // 1. Find user
      const user = await prisma.user.findUnique({
        where: { email }
      });

      if (!user) {
        return res.status(401).json({ message: 'Identifiants invalides' });
      }

      // 2. Verify password
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: 'Identifiants invalides' });
      }

      // 3. Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });

    } catch (err) {
      console.error("[Auth] Login error:", err);
      res.status(500).json({ message: 'Erreur interne du serveur' });
    }
  });

  // Verify token (for frontend hydration)
  app.get('/api/auth/me', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Session expirée, veuillez vous reconnecter' });

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        res.json({ success: true, user: decoded });
    } catch (err) {
        res.status(401).json({ message: 'Session expirée, veuillez vous reconnecter' });
    }
  });
};

module.exports = setupAuthRoutes;
