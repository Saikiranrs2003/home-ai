const axios = require('axios');

const TAVILY_API_KEY = process.env.TAVILY_API_KEY;
const TAVILY_URL = 'https://api.tavily.com/search';

async function searchProperties(query, location) {
  try {
    // Build search query
    let searchQuery = `${query} rental house`;
    if (location) {
      searchQuery += ` ${location}`;
    }
    searchQuery += ' site:olx.in OR site:magicbricks.com OR site:99acres.com';

    const response = await axios.post(TAVILY_URL, {
      api_key: TAVILY_API_KEY,
      query: searchQuery,
      search_depth: 'basic',
      max_results: 10,
      include_answer: false,
      include_raw_content: false
    });

    const results = response.data.results || [];
    
    // Format results
    return results.map(item => ({
      title: item.title || 'Property',
      description: item.content || 'No description available',
      url: item.url || '#',
      price: extractPrice(item.content || item.title),
      location: extractLocation(item.content || item.title)
    }));

  } catch (error) {
    console.error('Tavily search error:', error);
    return [];
  }
}

function extractPrice(text) {
  const match = text.match(/₹\s*([\d,]+)/) || 
                text.match(/([\d,]+)\s*(?:₹|Rupees)/);
  return match ? `₹${match[1]}` : 'Price not specified';
}

function extractLocation(text) {
  const locations = ['Yelahanka', 'Kogilu', 'Attur', 'Hebbal', 'Thanisandra', 
                     'Sahakara Nagar', 'Whitefield', 'HSR Layout', 'Indiranagar'];
  for (const loc of locations) {
    if (text.includes(loc)) return loc;
  }
  return 'Location not specified';
}

module.exports = {
  searchProperties
};