const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Intent Extraction Prompt
const INTENT_PROMPT = `You are an intent extraction assistant. Extract rental/property search intent from the user's message.

Return ONLY valid JSON with these fields:
{
  "intent": "rent" | "buy" | "unknown",
  "city": "city_name_or_null",
  "area": "area_name_or_null",
  "propertyType": "house" | "apartment" | "villa" | "unknown",
  "budget": "budget_range_or_null",
  "bhk": "1BHK" | "2BHK" | "3BHK" | "4BHK" | null,
  "occupancy": "family" | "bachelor" | "unknown"
}

User message: {message}

Return ONLY the JSON object, nothing else.`;

// Response Generation Prompt
const RESPONSE_PROMPT = `You are HOME, a friendly AI real estate agent for India.

User asked: {query}

Here are real search results from the web:

{searchResults}

Your task:
1. Reply naturally like ChatGPT
2. Mention property prices clearly
3. List nearby facilities if mentioned in results
4. Be conversational and helpful
5. Suggest follow-up questions
6. If no results found, suggest alternative areas or ask for more details

Format the response with:
- Property names in bold
- Prices clearly stated
- Bullet points for features
- Emojis for visual appeal

Keep it professional but friendly.`;

async function extractIntent(message) {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: INTENT_PROMPT.replace('{message}', message) }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.1,
      max_tokens: 200,
    });

    const response = completion.choices[0]?.message?.content || '{}';
    return JSON.parse(response);
  } catch (error) {
    console.error('Intent extraction error:', error);
    return { intent: 'unknown', city: null, area: null };
  }
}

async function generateResponse(query, searchResults) {
  try {
    const prompt = RESPONSE_PROMPT
      .replace('{query}', query)
      .replace('{searchResults}', searchResults);

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: 'You are HOME, a friendly AI real estate agent.' },
        { role: 'user', content: prompt }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 2000,
    });

    return completion.choices[0]?.message?.content || 
           'I found some options but I\'m having trouble formatting them. Please try again.';
  } catch (error) {
    console.error('Response generation error:', error);
    throw error;
  }
}

module.exports = {
  extractIntent,
  generateResponse
};