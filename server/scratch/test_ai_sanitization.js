const aiService = require('../src/services/aiService');

// Mock response from Mistral WITH bad control characters
const mockRawResponse = {
  choices: [{
    message: {
      content: `{
        "ai_score": 88,
        "summary": "This is a summary with a ACTUAL 
newline and a	TAB and a carriage return
which usually breaks JSON.parse.",
        "skills": ["React", "Node.js"],
        "experience_years": 5
      }`
    }
  }]
};

console.log("--- Testing AI Sanitization ---");
const result = aiService.parseAIResponse(mockRawResponse);

console.log("Parsed Result:", JSON.stringify(result, null, 2));

if (result.ai_score === 88 && result.summary.includes("newline")) {
  console.log("\n✅ SUCCESS: Control characters sanitized and JSON parsed correctly.");
} else {
  console.log("\n❌ FAILURE: Parsing failed or data lost.");
  process.exit(1);
}
