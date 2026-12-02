const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const path = require('path');

dotenv.config();

const { PORT, CLIENT_ORIGINS } = require('./config');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGINS,
    methods: ['GET', 'POST'],
    credentials: true
  },
  transports: ['websocket'],
  pingTimeout: 60000,
  pingInterval: 25000,
  upgradeTimeout: 30000,
  allowUpgrades: true,
  cookie: false
});

const setupCandidateRoutes = require('./controllers/candidateController');
const setupSettingsRoutes = require('./controllers/settingsController');
const setupAuthRoutes = require('./controllers/authController');
const setupAnalyticsRoutes = require('./controllers/analyticsController');
const setupNotificationRoutes = require('./controllers/notificationController');
const setupEvaluationRoutes = require('./controllers/evaluationController');
const setupDocumentRoutes = require('./controllers/documentController');
const setupApprovalRoutes = require('./controllers/approvalController');
const setupChatbotRoutes = require('./controllers/chatbotController');
const setupEmployeeRoutes = require('./controllers/employeeController');
const setupOnboardingRoutes = require('./controllers/onboardingController');
const chatbotService = require('./services/chatbotService');
const { startWorker } = require('./jobs/worker');

app.use(cors({
  origin: CLIENT_ORIGINS,
  credentials: true
}));
app.use(express.json());

// Public Document Access (Bypasses Auth)
app.use('/storage/docs', express.static(path.join(__dirname, '../storage/docs')));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// AI Status — public, no auth required (polled by frontend every 30s)
app.get('/api/ai/status', (req, res) => {
  const aiService = require('./services/aiService');
  res.json(aiService.getStatus());
});

// Global IO instance
app.set('io', io);

// Initialize Services
startWorker(io);

// Initialize Routes
setupAuthRoutes(app);
setupCandidateRoutes(app);
setupSettingsRoutes(app, io);
setupAnalyticsRoutes(app);
setupNotificationRoutes(app);
setupEvaluationRoutes(app);
setupDocumentRoutes(app);
setupApprovalRoutes(app);
setupChatbotRoutes(app);
setupEmployeeRoutes(app);
setupOnboardingRoutes(app);

// Socket.io connection logic
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('disconnect', (reason) => {
    console.log(`Socket ${socket.id} disconnected: ${reason}`);
    socket.removeAllListeners();
  });
  
  // Interactive Chatbot Simulation
  socket.on('start_chatbot', ({ candidateId }) => {
    const firstMsg = chatbotService.startSession(candidateId);
    socket.emit('chatbot_message', { content: firstMsg, role: 'assistant' });
  });

  socket.on('send_chatbot_message', async ({ candidateId, message }) => {
    const reply = await chatbotService.handleResponse(candidateId, message, io);
    if (reply) {
      socket.emit('chatbot_message', { content: reply, role: 'assistant' });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`TalentFlow Server running on port ${PORT}`);
});

module.exports = { app, io, server };
