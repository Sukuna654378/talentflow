const aiService = require('./aiService');

/**
 * Risk Service for TalentFlow
 * Combines deterministic rule-based checks and AI-flagged behavioral analysis.
 */

class RiskService {
  constructor() {
    this.salaryLimits = {
      'JUNIOR': 8000,
      'SENIOR': 15000,
      'ARCHITECT': 25000
    };
  }

  async runRuleBasedChecks(candidate, data) {
    const risks = [];
    const { salaryExpectation, grade, skills = [] } = data;

    // Salary vs Grade Limit
    if (grade && salaryExpectation > this.salaryLimits[grade]) {
      risks.push({
        category: 'Rule-Based Risk',
        message: `Salary expectation (MAD ${salaryExpectation}) exceeds ${grade} limit (MAD ${this.salaryLimits[grade]})`
      });
    }

    // Missing critical skills (Mock)
    if (candidate.position.includes('Backend') && !skills.includes('Node.js')) {
      risks.push({
        category: 'Rule-Based Risk',
        message: 'Missing critical skill: Node.js'
      });
    }

    return risks;
  }

  async runAIFlaggedChecks(transcript) {
    // If AI is disabled, generate high-quality mock behavioral risks
    if (!aiService.isAIEnabled()) {
      await new Promise(resolve => setTimeout(resolve, 800));
      return [
        {
          category: 'AI-Flagged Risk',
          message: 'Potential uncertainty regarding long-term availability.'
        },
        {
          category: 'AI-Flagged Risk',
          message: 'Slight inconsistency between CV experience and chatbot responses.'
        }
      ];
    }

    // Real Claude logic would go here
    console.log("[Risk Engine] Running Claude behavioral analysis on transcript...");
    const analysis = await aiService.analyzeInterview(transcript);
    return [
        { category: 'AI-Flagged Risk', message: analysis.summary }
    ];
  }
}

module.exports = new RiskService();
