const aiService = require('./aiService');

class ChatbotService {
  constructor() {
    this.sessions = new Map();
  }

  startSession(candidateId) {
    const session = {
      candidateId,
      transcript: [],
      currentQuestion: 0,
      questions: [
        "Qu'est-ce qui vous motive à postuler pour ce poste chez nous ?",
        "Quelle est votre disponibilité pour commencer (préavis) ?",
        "Quelles sont vos prétentions salariales annuelles (en MAD) ?",
        "Parlez-nous d'un défi professionnel complexe que vous avez résolu récemment.",
        "Comment décririez-vous votre environnement de travail idéal ?"
      ],
      completed: false
    };
    this.sessions.set(candidateId, session);
    return session.questions[0];
  }

  async handleResponse(candidateId, message, io) {
    const session = this.sessions.get(candidateId);
    if (!session || session.completed) return null;

    session.transcript.push({ role: 'candidate', content: message });
    session.currentQuestion++;

    if (session.currentQuestion < session.questions.length) {
      const nextQ = session.questions[session.currentQuestion];
      session.transcript.push({ role: 'assistant', content: nextQ });
      return nextQ;
    } else {
      // Interview complete
      session.completed = true;
      console.log(`[Chatbot] Session complete for ${candidateId}. Analyzing...`);
      
      const analysis = await aiService.analyzeInterview(session.transcript);
      
      // Update real-time
      io.emit('chatbot_completed', { 
        candidateId, 
        analysis,
        transcript: session.transcript 
      });

      return "Merci beaucoup ! Notre IA analyse vos réponses. Nous reviendrons vers vous très prochainement.";
    }
  }
}

module.exports = new ChatbotService();
