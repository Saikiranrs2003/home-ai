function buildSearchQuery(intent) {
  const parts = [];
  
  if (intent.intent === 'rent') parts.push('rent');
  else if (intent.intent === 'buy') parts.push('buy');
  
  if (intent.bhk) parts.push(intent.bhk);
  if (intent.propertyType && intent.propertyType !== 'unknown') {
    parts.push(intent.propertyType);
  }
  
  if (intent.area) parts.push(intent.area);
  else if (intent.city) parts.push(intent.city);
  
  return parts.join(' ');
}

function formatResultsForPrompt(results, query) {
  if (!results || results.length === 0) {
    return 'No properties found. Please try with different search terms.';
  }

  let formatted = `I found ${results.length} property listings for "${query}":\n\n`;
  
  results.forEach((item, index) => {
    formatted += `${index + 1}. **${item.title}**\n`;
    formatted += `   💰 ${item.price}\n`;
    formatted += `   📍 ${item.location}\n`;
    formatted += `   🔗 ${item.url}\n\n`;
  });

  return formatted;
}

module.exports = {
  buildSearchQuery,
  formatResultsForPrompt
};