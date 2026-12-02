const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const aiService = require('../src/services/aiService');

async function test() {
    const cvText = "Senior software engineer with 8 years experience in React, Node.js and PostgreSQL. Led teams of 10+ developers at major tech companies.";
    
    console.log("🚀 Starting AI Analysis Test...");
    try {
        const result = await aiService.analyzeCV(cvText);
        console.log("\n✅ [Test Output] AI Analysis Result:");
        console.log(JSON.stringify(result, null, 2));
        
        if (typeof result.ai_score === 'number') {
            console.log(`\n💎 SUCCESS: AI Score is a valid number: ${result.ai_score}`);
        } else {
            console.log(`\n❌ FAILURE: AI Score is ${typeof result.ai_score}: ${result.ai_score}`);
        }
    } catch (err) {
        console.error("Critical Test Error:", err);
    }
}

test();
