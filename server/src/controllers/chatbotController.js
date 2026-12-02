const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

router.post('/:candidateId/analyze', async (req, res) => {
    try {
        const { candidateId } = req.params;
        const { transcript } = req.body;

        if (!transcript || !Array.isArray(transcript)) {
            return res.status(400).json({ error: 'Valid transcript array is required.' });
        }

        const candidate = await prisma.candidate.findUnique({
            where: { id: candidateId }
        });

        if (!candidate) return res.status(404).json({ error: 'Candidate not found.' });

        console.log(`[ChatbotController] Analyzing transcript for candidate ${candidateId}...`);
        
        // Ensure aiService has the correct method. We checked aiService.js and saw analyzeInterview(transcript).
        const result = await aiService.analyzeInterview(transcript);
        
        // Update candidate in database
        const updated = await prisma.candidate.update({
            where: { id: candidateId },
            data: {
                behavioral_score: result.behavioral_score || null,
                chatbot_summary: result.summary + (result.transcript_analysis ? ` | Details: ${result.transcript_analysis}` : ''),
                chatbot_transcript: transcript
            }
        });

        console.log(`[ChatbotController] Update successful. Score: ${result.behavioral_score}`);

        res.json({
            success: true,
            score: result.behavioral_score,
            summary: result.summary,
            analysis: result.transcript_analysis
        });
    } catch (error) {
        console.error('[ChatbotController] Error:', error);
        res.status(500).json({ error: error.message });
    }
});

module.exports = function(app) {
    app.use('/api/chatbot', router);
};
