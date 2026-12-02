const { Mistral } = require('@mistralai/mistralai');

/**
 * AI Service for TalentFlow (Mistral AI Edition)
 * Handles CV parsing, scoring, behavioral analysis, and risk flagging.
 */

class AIService {
  constructor() {
    this.aiEnabled = process.env.AI_ENABLED === 'true';
    this.apiKey = process.env.MISTRAL_API_KEY;
    this.model = 'mistral-medium-latest';

    if (this.apiKey) {
      this.client = new Mistral({ apiKey: this.apiKey });
    }

    console.log(`[AI Engine] Initialized with Mistral AI. Status: ${this.aiEnabled ? 'ACTIVE' : 'MOCK'}`);
  }

  setAIEnabled(status) {
    this.aiEnabled = status;
    console.log(`[AI Engine] Global Switch: ${this.aiEnabled ? 'ENABLED (Mistral)' : 'DISABLED (Mock)'}`);
  }

  isAIEnabled() {
    return this.aiEnabled;
  }

  getStatus() {
    if (!this.aiEnabled) return { enabled: false, status: 'mock' };
    if (this.client)     return { enabled: true,  status: 'active' };
    return                      { enabled: true,  status: 'unavailable' };
  }

  // --- MOCK FALLBACKS ---
  async mockAnalyzeCV(text) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      ai_score: 65,
      skills: ['Leadership', 'Communication', 'Analyse'],
      experience_years: 5,
      summary: 'Profil expérimenté avec de solides compétences techniques et managériales.'
    };
  }

  async mockAnalyzeChatbot(transcript) {
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
      behavioral_score: 92,
      summary: "Candidat démontrant de bonnes aptitudes techniques et une communication claire.",
      transcript_analysis: "Perspectives positives, le salaire correspond à la fourchette."
    };
  }

  // --- HELPERS ---

  /**
   * Universal AI Response Parser
   * Sanitizes bad control characters and normalizes JSON schemas.
   */
  parseAIResponse(rawResponse) {
    try {
      let text = '';
      
      if (typeof rawResponse === 'string') {
        text = rawResponse;
      } else if (rawResponse?.content && typeof rawResponse.content === 'string') {
        text = rawResponse.content;
      } else if (rawResponse?.choices?.[0]?.message?.content) {
        text = rawResponse.choices[0].message.content;
      } else {
        text = JSON.stringify(rawResponse);
      }

      // 1. Strip markdown fences and backticks
      text = text
        .replace(/```json\n?/gi, '')
        .replace(/```\n?/gi, '')
        .replace(/`/g, '')
        .trim();

      // 2. Find JSON object via greedy matching
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found in response');
      
      let jsonStr = jsonMatch[0];
      
      // 3. SANITIZATION: Fix bad control characters inside JSON strings
      // We look for values: "content" and sanitize their interiors
      jsonStr = jsonStr.replace(/:\s*"([^"]*)"/g, (match, p1) => {
        const cleaned = p1
          .replace(/\n/g, ' ')
          .replace(/\r/g, ' ')
          .replace(/\t/g, ' ')
          .replace(/\\/g, '\\\\');
        return `: "${cleaned}"`;
      });

      console.log('[AI Debug] Sanitized JSON:', jsonStr);
      
      const parsed = JSON.parse(jsonStr);

      return {
        ai_score: Number(parsed.ai_score || parsed.score || parsed.overall_score || parsed.rating || parsed.behavioral_score || 50),
        skills: Array.isArray(parsed.skills) ? parsed.skills : [],
        experience_years: Number(parsed.experience_years || 0),
        summary: String(parsed.summary || parsed.justification || parsed.comment || ''),
        recommendation: String(parsed.recommendation || ''),
        risk_level: String(parsed.risk_level || ''),
        risk_factors: Array.isArray(parsed.risk_factors) ? parsed.risk_factors : [],
        reasons: Array.isArray(parsed.reasons) ? parsed.reasons : [],
        isMock: !this.aiEnabled || !this.client
      };
    } catch (e) {
      console.log('[AI Debug] Parse failed, attempting nuclear fallback:', e.message);
      
      // Nuclear Fallback: Attempt manual extraction of key fields if JSON.parse still fails
          try {
        const getVal = (key) => {
          const match = text.match(new RegExp(`"${key}"\\s*:\\s*([^,}]+)`));
          return match ? match[1].trim().replace(/"/g, '') : null;
        };
        return {
          ai_score: Number(getVal('ai_score') || getVal('score') || 50),
          summary: getVal('summary') || 'L\'analyse IA a rencontré un problème. Révision manuelle requise.',
          skills: [],
          experience_years: 0,
          isMock: true
        };
      } catch (innerE) {
        return {
          ai_score: 50,
          summary: 'Erreur critique d\'analyse IA.',
          isMock: true
        };
      }
    }
  }

  // --- MISTRAL IMPLEMENTATIONS ---

  async analyzeCV(cvText) {
    if (!this.aiEnabled || !this.client) return this.parseAIResponse(await this.mockAnalyzeCV(cvText));

    try {
      console.log(`[AI Engine] Parsing CV with Mistral (${this.model})...`);
      const response = await this.client.chat.complete({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: "Tu es un assistant RH professionnel.\nRéponds toujours en français uniquement.\nN'utilise jamais l'anglais dans tes réponses.\nN'utilise PAS de markdown (**, ##, *, etc.).\nTexte simple et professionnel uniquement.\nRépondez exclusivement avec un objet JSON valide.\nIMPORTANT: N'incluez aucun caractère de saut de ligne, tabulation ou caractère spécial à l'intérieur des valeurs de chaîne JSON. Gardez toutes les valeurs de chaîne sur une seule ligne."
          },
          {
            role: 'user',
            content: `Analyze this CV and return JSON: ai_score (0-100), skills (array), experience_years (number), and summary (one sentence).
            
CV Text:
${cvText}`
          }
        ],
        response_format: { type: 'json_object' }
      });

      return this.parseAIResponse(response);
    } catch (error) {
      console.error("[AI Engine] Mistral CV Error:", error);
      return this.parseAIResponse(await this.mockAnalyzeCV(cvText));
    }
  }

  async analyzeInterview(transcript) {
    if (!this.aiEnabled || !this.client) return this.parseAIResponse(await this.mockAnalyzeChatbot(transcript));

    try {
      const response = await this.client.chat.complete({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: "Tu es un assistant RH professionnel.\nRéponds toujours en français uniquement.\nN'utilise jamais l'anglais dans tes réponses.\nN'utilise PAS de markdown (**, ##, *, etc.).\nAnalyse de l'entretien.\nRetournez uniquement du JSON valide.\nIMPORTANT: N'incluez aucun caractère de saut de ligne, tabulation ou caractère spécial à l'intérieur des valeurs de chaîne JSON. Gardez toutes les valeurs de chaîne sur une seule ligne."
          },
          {
            role: 'user',
            content: `Transcript:\n\n${JSON.stringify(transcript)}`
          }
        ],
        response_format: { type: 'json_object' }
      });

      return this.parseAIResponse(response);
    } catch (error) {
      console.error("[AI Engine] Mistral Interview Error:", error);
      return this.parseAIResponse(await this.mockAnalyzeChatbot(transcript));
    }
  }

  async generateEvaluationInsight(candidate, scores) {
    if (!this.aiEnabled || !this.client) {
      return {
        summary: `Candidat démontrant de bonnes aptitudes techniques et une communication claire. Recommandé pour la prochaine étape.`,
        isMock: true
      };
    }

    try {
      const response = await this.client.chat.complete({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: "Tu es un assistant RH professionnel.\nRéponds toujours en français uniquement.\nN'utilise jamais l'anglais dans tes réponses.\nN'utilise PAS de markdown (**, ##, *, etc.).\nTEXTE SIMPLE UNIQUEMENT.\nIMPORTANT: Répondez avec un JSON valide uniquement.\nGardez toutes les valeurs de chaîne sur une seule ligne."
          },
          {
            role: 'user',
            content: `Write a one-sentence high-impact HR insight for ${candidate.name} (${candidate.position}) based on these scores: ${JSON.stringify(scores)}. JSON format: { "summary": "..." }`
          }
        ],
        response_format: { type: 'json_object' }
      });
      return this.parseAIResponse(response);
    } catch (e) {
      return { summary: "Résumé analytique actuellement indisponible.", isMock: true };
    }
  }

  async generateApprovalJustification(candidate, salaryData) {
    if (!this.aiEnabled || !this.client) {
      return {
        summary: `Recrutement validé conformément au budget RH 2026. Profil aligné avec les exigences du poste.`,
        isMock: true
      };
    }

    try {
      const prompt = `Tu es un responsable RH professionnel marocain.
Rédige un commentaire court et professionnel 
pour une demande d'approbation RH en français.

Contexte:
- Candidat: ${candidate.name}
- Poste: ${candidate.position}
- Département: ${candidate.department || 'Non spécifié'}
- Salaire mensuel brut: ${salaryData.base_salary} MAD

Instructions STRICTES:
- Répondre en français uniquement
- Maximum 2 phrases courtes
- Ton professionnel et formel
- PAS de markdown (pas de **, ##, *, _, etc.)
- PAS de listes ou puces
- PAS de caractères spéciaux
- Texte simple et direct uniquement
- Format: texte brut sans aucune mise en forme

Exemple de bon commentaire:
"Recrutement d'un Ingénieur Systèmes pour le 
renforcement de l'équipe technique (Poste budgété 2026). 
Salaire proposé conforme à la grille salariale du grade."

Génère un commentaire similaire pour ce candidat.
Réponds avec le texte du commentaire uniquement,
sans guillemets, sans introduction, sans explication.`;

      const response = await this.client.chat.complete({
        model: this.model,
        messages: [{ role: 'user', content: prompt }]
      });
      
      return { 
        summary: response.choices[0].message.content.trim(), 
        isMock: false 
      };
    } catch (e) {
      return { summary: "L'assistant de justification est hors ligne.", isMock: true };
    }
  }

  async predictAttritionRisk(employee) {
    if (!this.aiEnabled || !this.client) {
      return {
        risk_level: employee.turnover_risk_score > 70 ? 'ÉLEVÉ' : 'FAIBLE',
        reasons: ['Charge de travail', 'Salaire'],
        isMock: true
      };
    }

    try {
      const response = await this.client.chat.complete({
        model: this.model,
        messages: [
          {
            role: 'system',
            content: "Tu es un assistant RH professionnel.\nRéponds toujours en français uniquement.\nN'utilise jamais l'anglais dans tes réponses.\nN'utilise PAS de markdown (**, ##, *, etc.).\nPRÉDICTION DE RISQUE.\nIMPORTANT: Répondez avec un JSON valide uniquement.\nGardez toutes les valeurs de chaîne sur une seule ligne."
          },
          {
            role: 'user',
            content: `Predict attrition risk for employee ${employee.id}. Score: ${employee.turnover_risk_score}. Return JSON: risk_level (LOW/MEDIUM/HIGH), reasons (array of top 2 strings).`
          }
        ],
        response_format: { type: 'json_object' }
      });
      return this.parseAIResponse(response);
    } catch (e) {
      return { risk_level: 'INCONNU', reasons: [], isMock: true };
    }
  }
}

module.exports = new AIService();
