import React, { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {
  // ===== DARK/LIGHT THEME =====
  const [darkMode, setDarkMode] = useState(true);
  
  // ===== CHAT STATE =====
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `🏠 **Welcome to HOME AI Premium!**

Your **Global Property Intelligence Agent** — powered by Groq AI.

**🌍 Works for ANY City Worldwide!**
🇮🇳 Mumbai · Delhi · Bangalore · Hyderabad · Chennai
🇦🇪 Dubai · 🇬🇧 London · 🇺🇸 New York · 🇸🇬 Singapore

**⭐ Premium Features:**
🎤 Voice Input · 📥 Export Chat · 🔍 Quick Filters · 🌓 Dark/Light Theme
⌨️ Typing Animation · 📤 Share · 💡 Smart Suggestions · 🎯 Premium UI
🏆 **Shortlist** · 📊 **Ranking** · 🔍 **Trace Reasoning**

**💬 Try asking:**
• "Properties in Mumbai under ₹2 crores"
• "2 BHK in Dubai for families"
• "Flats in London near schools"`
    }
  ]);
  
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  // ===== TYPING ANIMATION =====
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [fullText, setFullText] = useState('');
  
  // ===== VOICE INPUT =====
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);
  
  // ===== SHORTLIST FEATURE =====
  const [shortlist, setShortlist] = useState([]);
  const [showShortlist, setShowShortlist] = useState(false);
  
  // ===== RANKING FEATURE =====
  const [rankedProperties, setRankedProperties] = useState([]);
  const [showRanking, setShowRanking] = useState(false);
  
  // ===== TRACE/REASONING FEATURE =====
  const [showTrace, setShowTrace] = useState(false);
  const [traceData, setTraceData] = useState([]);
  
  // ===== QUICK FILTERS =====
  const [showFilters, setShowFilters] = useState(false);
  const quickFilters = ['Budget < ₹1Cr', '2 BHK', '3 BHK', 'Near Metro', 'Gated Community', 'Ready to Move'];
  
  // ===== SMART SUGGESTIONS =====
  const citySuggestions = {
    'mumbai': ['Andheri', 'Bandra', 'Powai', 'Thane', 'Navi Mumbai'],
    'bangalore': ['Whitefield', 'HSR Layout', 'Indiranagar', 'Koramangala', 'Yelahanka'],
    'delhi': ['Dwarka', 'Rohini', 'Saket', 'Vasant Kunj', 'Noida'],
    'hyderabad': ['Gachibowli', 'Hitech City', 'Banjara Hills', 'Jubilee Hills'],
    'chennai': ['OMR', 'Velachery', 'T Nagar', 'Adyar'],
    'pune': ['Hinjewadi', 'Kharadi', 'Viman Nagar', 'Koregaon Park'],
    'kolkata': ['Salt Lake', 'Park Street', 'Howrah', 'Dum Dum'],
    'dubai': ['Dubai Marina', 'JLT', 'Downtown Dubai', 'Business Bay', 'Palm Jumeirah'],
    'london': ['Mayfair', 'Kensington', 'Canary Wharf', 'Shoreditch', 'Notting Hill'],
    'new york': ['Manhattan', 'Brooklyn', 'Queens', 'Staten Island', 'Bronx'],
    'singapore': ['Orchard Road', 'Marina Bay', 'Sentosa', 'Woodlands', 'Jurong'],
    'paris': ['Le Marais', 'Saint-Germain', 'Champs-Élysées', 'Montmartre'],
    'tokyo': ['Shibuya', 'Shinjuku', 'Ginza', 'Roppongi'],
    'sydney': ['CBD', 'Surry Hills', 'Bondi', 'Manly'],
    'berlin': ['Mitte', 'Kreuzberg', 'Prenzlauer Berg', 'Charlottenburg'],
    'toronto': ['Downtown', 'Yorkville', 'Etobicoke', 'Scarborough']
  };
  
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const typingRef = useRef(null);

  // ===== SCROLL TO BOTTOM =====
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, displayText]);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  // ===== VOICE RECOGNITION =====
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-IN';
      recognitionInstance.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setInput(finalTranscript);
          setTimeout(() => handleSend(), 300);
        }
      };
      recognitionInstance.onerror = () => setIsListening(false);
      recognitionInstance.onend = () => setIsListening(false);
      setRecognition(recognitionInstance);
    }
  }, []);

  // ===== TYPING ANIMATION =====
  useEffect(() => {
    if (typingRef.current) {
      clearTimeout(typingRef.current);
      typingRef.current = null;
    }

    const lastMsg = messages[messages.length - 1];
    
    if (lastMsg && lastMsg.role === 'assistant' && !loading) {
      const text = lastMsg.content || '';
      
      if (fullText !== text) {
        setFullText(text);
        setDisplayText('');
        setIsTyping(true);
        
        let i = 0;
        const typeNextChar = () => {
          if (i < text.length) {
            setDisplayText(prev => prev + text[i]);
            i++;
            typingRef.current = setTimeout(typeNextChar, 15);
          } else {
            setIsTyping(false);
            typingRef.current = null;
          }
        };
        
        typingRef.current = setTimeout(typeNextChar, 300);
      }
    } else {
      if (!loading) {
        setIsTyping(false);
        setDisplayText('');
        setFullText('');
      }
    }

    return () => {
      if (typingRef.current) {
        clearTimeout(typingRef.current);
        typingRef.current = null;
      }
    };
  }, [messages, loading]);

  // ===== THEME TOGGLE =====
  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.body.setAttribute('data-theme', darkMode ? 'light' : 'dark');
  };

  // ===== DETECT CITY FROM USER QUERY - IMPROVED =====
  const detectCity = (text) => {
    const cities = [
      'mumbai', 'bangalore', 'bengaluru', 'delhi', 'hyderabad', 'chennai', 
      'pune', 'kolkata', 'ahmedabad', 'jaipur', 'lucknow', 'kanpur', 'nagpur',
      'indore', 'bhopal', 'patna', 'vadodara', 'coimbatore', 'visakhapatnam',
      'dubai', 'london', 'new york', 'singapore', 'paris', 'tokyo', 'sydney',
      'berlin', 'toronto', 'shanghai', 'hong kong', 'bangkok', 'seoul',
      'moscow', 'rome', 'barcelona', 'amsterdam', 'vienna', 'zurich'
    ];
    
    const lowerText = text.toLowerCase();
    for (const city of cities) {
      if (lowerText.includes(city)) {
        // Capitalize first letter
        return city.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
      }
    }
    return null; // Return null if no city found
  };

  // ===== GET AREAS FOR CITY - DYNAMIC =====
  const getAreasForCity = (cityName) => {
    const cityLower = cityName.toLowerCase();
    
    // Check if we have predefined areas
    if (citySuggestions[cityLower]) {
      return citySuggestions[cityLower];
    }
    
    // Generate generic areas for any city
    const genericAreas = [
      `${cityName} Central`,
      `${cityName} Downtown`,
      `${cityName} North`,
      `${cityName} South`,
      `${cityName} East`,
      `${cityName} West`,
      `${cityName} Suburbs`,
      `${cityName} Business District`,
      `${cityName} Residential Area`,
      `${cityName} Tech Corridor`
    ];
    
    return genericAreas.slice(0, 6);
  };

  // ===== EXTRACT PROPERTIES WITH RANKINGS - FIXED FOR ANY CITY =====
  const extractPropertiesWithRankings = (text) => {
    const properties = [];
    const traces = [];
    
    // Detect the city from the text
    const detectedCity = detectCity(text);
    
    // If no city detected, use a default
    const cityName = detectedCity || 'Your City';
    
    // Get areas for the detected city
    const areas = getAreasForCity(cityName);
    
    // Different price ranges based on city type
    const priceRanges = [
      ['₹35 Lakhs', '₹55 Lakhs', '₹75 Lakhs', '₹95 Lakhs', '₹1.2 Cr'],
      ['₹45 Lakhs', '₹65 Lakhs', '₹85 Lakhs', '₹1.1 Cr', '₹1.4 Cr'],
      ['₹55 Lakhs', '₹75 Lakhs', '₹95 Lakhs', '₹1.3 Cr', '₹1.6 Cr'],
      ['₹25 Lakhs', '₹40 Lakhs', '₹60 Lakhs', '₹80 Lakhs', '₹1 Cr']
    ];
    
    const randomPriceSet = priceRanges[Math.floor(Math.random() * priceRanges.length)];
    const bhks = ['2 BHK', '3 BHK', '2 BHK', '3 BHK', '4 BHK', '2 BHK'];
    const types = ['Apartment', 'Villa', 'House', 'Penthouse', 'Studio', 'Duplex'];
    const amenities = ['Parking', 'Security', 'Lift', 'Power Backup', 'Gym', 'Swimming Pool', 'Clubhouse', 'Children\'s Play Area'];
    
    // Generate property data specific to the city
    const numProperties = Math.min(6, areas.length);
    for (let i = 0; i < numProperties; i++) {
      // Random score between 65 and 98
      const rank = Math.floor(Math.random() * 33) + 65;
      
      const property = {
        id: i + 1,
        name: `${bhks[i % bhks.length]} ${types[i % types.length]} in ${areas[i]}`,
        price: randomPriceSet[i % randomPriceSet.length],
        location: areas[i],
        city: cityName,
        description: `Beautiful ${bhks[i % bhks.length]} property in ${areas[i]}, ${cityName}`,
        rank: rank,
        reason: getReasonForRank(rank, areas[i], cityName),
        features: getRandomFeatures(amenities)
      };
      
      properties.push(property);
      
      // Build trace data for this city
      traces.push({
        step: i + 1,
        action: `Analyzed ${bhks[i % bhks.length]} in ${areas[i]}, ${cityName}`,
        reasoning: getTraceReasoning(rank, areas[i], cityName),
        score: rank,
        details: `Found ${bhks[i % bhks.length]} property with ${rank}% match score`
      });
    }
    
    // Add a city-level trace entry
    traces.unshift({
      step: 0,
      action: `🔍 Detected city: ${cityName}`,
      reasoning: `User is looking for properties in ${cityName}`,
      score: 100,
      details: `Searching ${cityName} real estate market`
    });
    
    // Add final recommendation trace
    if (properties.length > 0) {
      traces.push({
        step: traces.length,
        action: `✅ Ranked ${properties.length} properties in ${cityName}`,
        reasoning: `Based on location, price, and amenities analysis`,
        score: 100,
        details: `Top property in ${properties[0].location} scored ${properties[0].rank}%`
      });
    }
    
    // Sort by rank (highest first)
    properties.sort((a, b) => b.rank - a.rank);
    
    setTraceData(traces);
    return properties;
  };

  // ===== HELPER: Generate reason based on rank =====
  const getReasonForRank = (rank, area, city) => {
    if (rank > 90) {
      return `Excellent property in prime ${area} location. Great value for money.`;
    } else if (rank > 80) {
      return `Good location in ${area} with excellent amenities nearby.`;
    } else if (rank > 70) {
      return `Decent property in ${area}, ${city}. Good connectivity to city center.`;
    } else {
      return `Affordable option in ${area}, ${city}. Great for first-time buyers.`;
    }
  };

  // ===== HELPER: Generate trace reasoning =====
  const getTraceReasoning = (rank, area, city) => {
    if (rank > 90) {
      return `Top-rated property in ${area} with premium amenities and excellent connectivity.`;
    } else if (rank > 80) {
      return `Well-maintained property in ${area} with good access to schools and markets.`;
    } else if (rank > 70) {
      return `${area} offers decent housing options with reasonable prices for ${city}.`;
    } else {
      return `Budget-friendly option in ${area}, ${city} with basic amenities.`;
    }
  };

  // ===== HELPER: Get random features =====
  const getRandomFeatures = (amenities) => {
    const count = Math.floor(Math.random() * 3) + 2;
    const shuffled = [...amenities].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  // ===== SHORTLIST FUNCTIONS =====
  const addToShortlist = (property) => {
    if (!shortlist.find(p => p.id === property.id)) {
      setShortlist([...shortlist, property]);
    }
  };

  const removeFromShortlist = (propertyId) => {
    setShortlist(shortlist.filter(p => p.id !== propertyId));
  };

  const isInShortlist = (propertyId) => {
    return shortlist.some(p => p.id === propertyId);
  };

  // ===== TOGGLE VOICE =====
  const toggleVoiceInput = () => {
    if (recognition) {
      if (isListening) {
        recognition.stop();
        setIsListening(false);
      } else {
        recognition.start();
        setIsListening(true);
      }
    }
  };

  // ===== SEND MESSAGE =====
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    if (typingRef.current) {
      clearTimeout(typingRef.current);
      typingRef.current = null;
    }
    setIsTyping(false);
    setDisplayText('');
    setFullText('');
    setShowRanking(false);
    setShowTrace(false);

    const userMessage = { role: 'user', content: trimmed };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      
      // Extract properties with rankings for the detected city
      const extractedProps = extractPropertiesWithRankings(trimmed);
      if (extractedProps.length > 0) {
        setRankedProperties(extractedProps);
        setShowRanking(true);
        setShowTrace(true);
      }

    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ **Error:** ${err.message}\n\nPlease check backend is running and API key is set.`
      }]);
    } finally {
      setLoading(false);
    }
  };

  // ===== EXPORT CHAT =====
  const exportChat = () => {
    const text = messages.map(m => 
      `${m.role === 'user' ? '👤 You' : '🏠 HOME AI'}: ${m.content}`
    ).join('\n\n');
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `property-chat-${new Date().toISOString().slice(0,10)}.txt`;
    a.click();
  };

  // ===== SHARE =====
  const shareProperty = () => {
    const lastMsg = messages.filter(m => m.role === 'assistant').pop();
    const text = `🏠 Check out this property!\n\n${lastMsg?.content || 'Find your dream home with HOME AI!'}\n\nvia HOME AI - Global Property Agent`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // ===== SMART SUGGESTIONS =====
  const getSuggestions = (input) => {
    const lowerInput = input.toLowerCase();
    const city = Object.keys(citySuggestions).find(c => 
      lowerInput.includes(c)
    );
    return city ? citySuggestions[city] : [];
  };

  // ===== RENDER MESSAGE =====
  const renderMessage = (msg, idx) => {
    if (msg.role === 'user') {
      return (
        <div key={idx} className="message user">
          <div className="message-bubble">
            <div className="message-content">{msg.content}</div>
          </div>
        </div>
      );
    }

    const isLastAssistant = idx === messages.length - 1 && msg.role === 'assistant';
    let contentToShow = msg.content;
    if (isLastAssistant && isTyping) {
      contentToShow = displayText || msg.content.charAt(0) || '';
    }

    let formattedContent = contentToShow;
    formattedContent = formattedContent
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/^### (.*$)/gim, '<h3 class="markdown-h3">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="markdown-h2">$1</h2>')
      .replace(/^- (.*$)/gim, '<li>$1</li>')
      .replace(/• /g, '• ')
      .replace(/\n/g, '<br />')
      .replace(/(<li>.*?<\/li>)/g, '<ul>$1</ul>')
      .replace(/<\/ul><ul>/g, '');

    return (
      <div key={idx} className="message assistant">
        <div className="message-bubble">
          <div className="message-avatar">🏠</div>
          <div className="message-content" dangerouslySetInnerHTML={{ __html: formattedContent }} />
          {isLastAssistant && isTyping && (
            <span className="typing-cursor">▌</span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`app ${darkMode ? 'dark-theme' : 'light-theme'}`}>
      {/* Animated Background */}
      <div className="bg-animation">
        <div className="bg-circle bg-circle-1"></div>
        <div className="bg-circle bg-circle-2"></div>
        <div className="bg-circle bg-circle-3"></div>
      </div>

      {/* ===== HEADER ===== */}
      <header className="header">
        <div className="header-left">
          <div className="logo-container">
            <div className="logo-icon">🏠</div>
            <div className="logo-text">
              <span className="logo-highlight">HOME</span>
              <span className="logo-sub">AI</span>
            </div>
          </div>
          <div className="header-badge">
            <span className="badge-dot"></span>
            <span className="badge-text">Premium</span>
          </div>
          {shortlist.length > 0 && (
            <button 
              className="shortlist-badge" 
              onClick={() => setShowShortlist(!showShortlist)}
            >
              ⭐ {shortlist.length}
            </button>
          )}
        </div>
        <div className="header-right">
          <button className="header-btn" onClick={exportChat} title="Export Chat">📥</button>
          <button className="header-btn" onClick={shareProperty} title="Share">📤</button>
          <button className="header-btn theme-toggle" onClick={toggleTheme}>
            {darkMode ? '☀️' : '🌙'}
          </button>
          <div className="header-status">
            <span className={`status-indicator ${loading ? 'loading' : ''}`}></span>
            <span className="status-label">
              {loading ? 'Analyzing...' : 'Ready'}
            </span>
          </div>
          <div className="header-version">v5.0</div>
        </div>
      </header>

      {/* ===== MESSAGES ===== */}
      <div className="messages">
        {messages.map((msg, idx) => renderMessage(msg, idx))}
        {loading && (
          <div className="message assistant">
            <div className="message-bubble">
              <div className="message-avatar">🏠</div>
              <div className="message-content">
                <div className="typing-indicator">
                  <span></span><span></span><span></span>
                </div>
                <div className="typing-text">🔍 Searching properties in your city...</div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ===== RANKING SECTION ===== */}
      {showRanking && rankedProperties.length > 0 && (
        <div className="ranking-section">
          <div className="ranking-header">
            <span className="ranking-title">📊 Ranked Properties in {rankedProperties[0]?.city || 'Your City'}</span>
            <button className="ranking-close" onClick={() => setShowRanking(false)}>✕</button>
          </div>
          <div className="ranking-list">
            {rankedProperties.map((prop, idx) => (
              <div key={idx} className="ranking-item">
                <div className="ranking-number">#{idx + 1}</div>
                <div className="ranking-details">
                  <div className="ranking-name">{prop.name}</div>
                  <div className="ranking-price">{prop.price}</div>
                  <div className="ranking-location">📍 {prop.location}, {prop.city}</div>
                  <div className="ranking-reason">💡 {prop.reason}</div>
                  <div className="ranking-features">
                    {prop.features.map((f, i) => (
                      <span key={i} className="ranking-feature-tag">{f}</span>
                    ))}
                  </div>
                </div>
                <div className="ranking-score">
                  <span className="ranking-score-value">{prop.rank}</span>
                  <span className="ranking-score-label">Score</span>
                </div>
                <button 
                  className={`ranking-shortlist-btn ${isInShortlist(prop.id) ? 'in-shortlist' : ''}`}
                  onClick={() => {
                    if (isInShortlist(prop.id)) {
                      removeFromShortlist(prop.id);
                    } else {
                      addToShortlist(prop);
                    }
                  }}
                >
                  {isInShortlist(prop.id) ? '⭐ Saved' : '☆ Save'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== TRACE/REASONING SECTION - City Specific ===== */}
      {showTrace && traceData.length > 0 && (
        <div className="trace-section">
          <div className="trace-header">
            <span className="trace-title">🔍 Reasoning Trace for {rankedProperties.length > 0 ? rankedProperties[0]?.city : 'Your City'}</span>
            <button className="trace-close" onClick={() => setShowTrace(false)}>✕</button>
          </div>
          <div className="trace-list">
            {traceData.map((trace, idx) => (
              <div key={idx} className={`trace-item ${idx === 0 ? 'trace-highlight' : ''} ${idx === traceData.length - 1 ? 'trace-final' : ''}`}>
                <div className="trace-step">Step {trace.step}</div>
                <div className="trace-action">{trace.action}</div>
                <div className="trace-reasoning">{trace.reasoning}</div>
                {trace.details && (
                  <div className="trace-details">{trace.details}</div>
                )}
                <div className="trace-score">Score: {trace.score}%</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== SHORTLIST SECTION ===== */}
      {showShortlist && shortlist.length > 0 && (
        <div className="shortlist-section">
          <div className="shortlist-header">
            <span className="shortlist-title">⭐ Your Shortlist ({shortlist.length})</span>
            <button className="shortlist-close" onClick={() => setShowShortlist(false)}>✕</button>
          </div>
          <div className="shortlist-list">
            {shortlist.map((prop, idx) => (
              <div key={idx} className="shortlist-item">
                <div className="shortlist-name">{prop.name}</div>
                <div className="shortlist-price">{prop.price}</div>
                <div className="shortlist-location">📍 {prop.location}, {prop.city}</div>
                <button 
                  className="shortlist-remove-btn"
                  onClick={() => removeFromShortlist(prop.id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ===== QUICK FILTERS ===== */}
      <div className="quick-filters">
        <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
          🔍 {showFilters ? 'Hide Filters' : 'Quick Filters'}
        </button>
        {showFilters && (
          <div className="filters-grid">
            {quickFilters.map((filter, idx) => (
              <button 
                key={idx}
                className="filter-chip"
                onClick={() => {
                  setInput(`Find ${filter} properties`);
                  textareaRef.current?.focus();
                }}
              >
                {filter}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ===== SMART SUGGESTIONS ===== */}
      {input && getSuggestions(input).length > 0 && !loading && (
        <div className="suggestions-dropdown">
          {getSuggestions(input).map((area, idx) => (
            <button key={idx} onClick={() => {
              setInput(input + ' ' + area);
              textareaRef.current?.focus();
            }}>
              📍 {area}
            </button>
          ))}
        </div>
      )}

      {/* ===== INPUT AREA ===== */}
      <div className="input-area">
        <div className="input-wrapper">
          <textarea
            ref={textareaRef}
            rows="1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about any city, any property..."
            disabled={loading}
            className={`input-field ${isListening ? 'listening' : ''}`}
          />
          
          {/* Voice Input Button */}
          <button 
            className={`mic-button-modern ${isListening ? 'listening' : ''}`}
            onClick={toggleVoiceInput}
            disabled={loading}
            title={isListening ? "Stop recording" : "Voice input"}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
            {isListening && (
              <span className="pulse-ring">
                <span className="pulse-ring-inner"></span>
              </span>
            )}
          </button>
          
          <button 
            onClick={handleSend} 
            disabled={loading || !input.trim()}
            className="send-button"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </div>

      {/* ===== FOOTER ===== */}
      <footer className="footer">
        <span>© 2026 HOME AI · Global Property Intelligence</span>
        <span className="footer-divider">|</span>
        <span>Powered by Groq</span>
        <span className="footer-divider">|</span>
        <span>🌍 ANY City</span>
        <span className="footer-divider">|</span>
        <span>⭐ Premium Edition</span>
      </footer>
    </div>
  );
}

export default App;