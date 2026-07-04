const groqService = require('../services/groqService');
const tavilyService = require('../services/tavilyService');
const promptService = require('../services/promptService');

async function chatHandler(req, res) {
  try {
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Please enter a message' });
    }

    // Step 1: Extract intent
    const intent = await groqService.extractIntent(message);
    console.log('Intent:', intent);

    // Step 2: Build search query
    const searchQuery = promptService.buildSearchQuery(intent);
    console.log('Search Query:', searchQuery);

    // Step 3: Search Tavily
    const searchResults = await tavilyService.searchProperties(
      searchQuery,
      intent.area || intent.city
    );
    console.log('Search Results:', searchResults.length);

    // Step 4: Format results for prompt
    const formattedResults = promptService.formatResultsForPrompt(searchResults, message);

    // Step 5: Generate final response with Groq
    const response = await groqService.generateResponse(message, formattedResults);

    res.json({
      response,
      metadata: {
        intent,
        resultsFound: searchResults.length,
        searchQuery
      }
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: error.message || 'Failed to process your request'
    });
  }
}

module.exports = {
  chatHandler
};