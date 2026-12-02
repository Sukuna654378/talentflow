const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticate } = require('../middleware/authMiddleware');
const path = require('path');
const fs = require('fs');

const setupDocumentRoutes = (app) => {
  // List all documents
  app.get('/api/documents', authenticate, async (req, res) => {
    try {
      const documents = await prisma.document.findMany({
        include: {
          candidate: {
            select: { name: true, position: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      res.json(documents);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch documents' });
    }
  });

  // Download a document
  app.get('/api/documents/download/:filename', authenticate, (req, res) => {
    const filename = req.params.filename;
    // Security: Only allow filenames from our storage/docs structure
    if (filename.includes('..') || !filename.endsWith('.pdf')) {
        return res.status(403).json({ error: 'Access denied' });
    }

    const filePath = path.join(__dirname, '../../storage/docs', filename);
    if (fs.existsSync(filePath)) {
      res.download(filePath);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  });

  // Serve static files for previews
  app.use('/storage/docs', (req, res, next) => {
      // Basic security check here if needed
      next();
  }, require('express').static(path.join(__dirname, '../../storage/docs')));
};

module.exports = setupDocumentRoutes;
