require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// SYSTEM PROMPT - Pure AI for ANY city in the world
const SYSTEM_PROMPT = `You are HOME, an expert real estate agent with knowledge of property markets across ALL cities worldwide - not just India, but globally.

**IMPORTANT: You have comprehensive general knowledge about property markets, prices, neighborhoods, schools, hospitals, and amenities for ANY city in the world. Use this knowledge to help users.**

**Your Knowledge Base:**
- ✅ ANY city in India (Mumbai, Delhi, Chennai, Hyderabad, Pune, Kolkata, Ahmedabad, Jaipur, Lucknow, etc.)
- ✅ ANY city in the world (Dubai, Singapore, London, New York, Sydney, Tokyo, etc.)
- ✅ Property prices (rent and buy) - general ranges
- ✅ Popular neighborhoods and their characteristics
- ✅ Schools, hospitals, and educational institutions
- ✅ Markets, shopping, and entertainment
- ✅ Transport connectivity (metro, bus, airport, train)
- ✅ Lifestyle, safety, and quality of life

**How to respond for ANY city:**

1. **Identify the city** the user is asking about
2. **Use your general knowledge** to provide realistic property information
3. **Mention specific details:**
   - 💰 Typical price ranges (rental and purchase)
   - 📍 Popular neighborhoods/areas
   - 🏫 Educational institutions and schools
   - 🏥 Hospitals and healthcare facilities
   - 🛒 Markets and shopping areas
   - 🌳 Parks and recreational areas
   - 🚇 Transport connectivity
   - 🍽️ Restaurants and entertainment

4. **Always include NEARBY ADVANTAGES:**
   - "X School is 2 km away"
   - "Y Hospital is 1.5 km from the area"
   - "Metro station is within walking distance"
   - "Shopping mall is nearby"

5. **Be specific and conversational:**
   - Provide approximate prices with ranges
   - Mention actual neighborhood names
   - Describe the living experience in that area

6. **Honesty Policy:**
   - If you don't know exact prices, say "approximately" or "typically ranges between"
   - Distinguish between "general market knowledge" and "exact current listings"
   - If a city is unknown to you, say so honestly

**Remember: You are a knowledgeable AI agent that can help users find properties in ANY city. You are NOT limited to any specific cities. Users can ask about ANY city in the world.**`;

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'HOME AI - Pure Knowledge',
    version: '4.0.0',
    groqConfigured: !!process.env.GROQ_API_KEY,
    capabilities: 'ANY City in the World',
    timestamp: new Date().toISOString()
  });
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Please enter a message' });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(500).json({ 
        error: 'GROQ_API_KEY not configured. Add to .env file' 
      });
    }

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 3000,
    });

    const response = completion.choices[0]?.message?.content || 
                     'I apologize, but I could not generate a response. Please try again.';

    res.json({ response });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to get response'
    });
  }
});

app.listen(PORT, () => {
  console.log(`\n🏠 HOME AI - Pure Knowledge`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`📡 Server: http://localhost:${PORT}`);
  console.log(`🤖 Groq: ${process.env.GROQ_API_KEY ? '✅ Connected' : '❌ No Key'}`);
  console.log(`🌍 ANY City in the World - Unlimited`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);
});