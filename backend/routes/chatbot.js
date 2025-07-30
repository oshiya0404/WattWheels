const express = require('express');
const router = express.Router();

const cars = {
  'tesla model 3': {
    name: 'Tesla Model 3',
    price: '$45,000',
    range: '358 miles',
    charging: '0-80% in 31 minutes',
    topSpeed: '162 mph'
  },
  'nissan leaf': {
    name: 'Nissan Leaf',
    price: '$32,000',
    range: '212 miles',
    charging: '0-80% in 40 minutes',
    topSpeed: '90 mph'
  },
  'bmw i3': {
    name: 'BMW i3',
    price: '$50,000',
    range: '153 miles',
    charging: '0-80% in 42 minutes',
    topSpeed: '93 mph'
  },
  'tesla model y': {
    name: 'Tesla Model Y',
    price: '$65,000',
    range: '330 miles',
    charging: '0-80% in 27 minutes',
    topSpeed: '155 mph'
  },
  'chevrolet bolt ev': {
    name: 'Chevrolet Bolt EV',
    price: '$28,000',
    range: '259 miles',
    charging: '0-80% in 38 minutes',
    topSpeed: '93 mph'
  },
  'chevrolet bolt': {
    name: 'Chevrolet Bolt EV',
    price: '$28,000',
    range: '259 miles',
    charging: '0-80% in 38 minutes',
    topSpeed: '93 mph'
  },
  'audi e-tron': {
    name: 'Audi e-tron',
    price: '$75,000',
    range: '222 miles',
    charging: '0-80% in 30 minutes',
    topSpeed: '124 mph'
  },
  'audi etron': {
    name: 'Audi e-tron',
    price: '$75,000',
    range: '222 miles',
    charging: '0-80% in 30 minutes',
    topSpeed: '124 mph'
  },
  'ford mustang mach-e': {
    name: 'Ford Mustang Mach-E',
    price: '$55,000',
    range: '314 miles',
    charging: '0-80% in 38 minutes',
    topSpeed: '111 mph'
  },
  'ford mustang': {
    name: 'Ford Mustang Mach-E',
    price: '$55,000',
    range: '314 miles',
    charging: '0-80% in 38 minutes',
    topSpeed: '111 mph'
  },
  'mustang mach-e': {
    name: 'Ford Mustang Mach-E',
    price: '$55,000',
    range: '314 miles',
    charging: '0-80% in 38 minutes',
    topSpeed: '111 mph'
  },
  'volkswagen id.4': {
    name: 'Volkswagen ID.4',
    price: '$42,000',
    range: '275 miles',
    charging: '0-80% in 36 minutes',
    topSpeed: '99 mph'
  },
  'volkswagen id': {
    name: 'Volkswagen ID.4',
    price: '$42,000',
    range: '275 miles',
    charging: '0-80% in 36 minutes',
    topSpeed: '99 mph'
  },
  'hyundai ioniq 5': {
    name: 'Hyundai Ioniq 5',
    price: '$48,000',
    range: '303 miles',
    charging: '0-80% in 18 minutes',
    topSpeed: '115 mph'
  },
  'hyundai ioniq': {
    name: 'Hyundai Ioniq 5',
    price: '$48,000',
    range: '303 miles',
    charging: '0-80% in 18 minutes',
    topSpeed: '115 mph'
  },
  'lucid air dream': {
    name: 'Lucid Air Dream',
    price: '$140,000',
    range: '516 miles',
    charging: '0-80% in 22 minutes',
    topSpeed: '168 mph'
  },
  'lucid air': {
    name: 'Lucid Air Dream',
    price: '$140,000',
    range: '516 miles',
    charging: '0-80% in 22 minutes',
    topSpeed: '168 mph'
  }
};

function getBotResponse(message) {
  const lowerMessage = message.toLowerCase().trim();
  
  // Check for specific car requests first
  for (const [key, car] of Object.entries(cars)) {
    if (lowerMessage.includes(key) || lowerMessage.includes(car.name.toLowerCase())) {
      return `${car.name}:
Price: ${car.price}
Range: ${car.range}
Fast charging: ${car.charging}
Top speed: ${car.topSpeed}

Want to know more about this car or compare with others?`;
    }
  }
  
  // Simple greeting responses
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || 
      lowerMessage.includes('hey') || lowerMessage.includes('good morning') || 
      lowerMessage.includes('good afternoon') || lowerMessage.includes('good evening')) {
    return "Hi! I'm here to help with electric car questions. Ask me about prices, specific cars, or financing.";
  }
  
  // Pricing inquiries
  if (lowerMessage.includes('price') || lowerMessage.includes('cost') || 
      lowerMessage.includes('expensive') || lowerMessage.includes('cheap') || 
      lowerMessage.includes('pricing') || lowerMessage.includes('how much') ||
      lowerMessage.includes('financing') || lowerMessage.includes('loan') ||
      lowerMessage.includes('payment') || lowerMessage.includes('monthly')) {
    return "Our cars range from $28,000 (Chevrolet Bolt EV) to $140,000 (Lucid Air Dream). We offer 0% financing for qualified buyers. Which car are you interested in?";
  }
  
  // Delivery questions
  if (lowerMessage.includes('delivery') || lowerMessage.includes('shipping') || 
      lowerMessage.includes('when') || lowerMessage.includes('how long') || 
      lowerMessage.includes('arrive') || lowerMessage.includes('ship') ||
      lowerMessage.includes('timeline') || lowerMessage.includes('schedule')) {
    return "Standard delivery takes 2-4 weeks. Express delivery available in 1-2 weeks for extra cost. Free delivery within 50 miles.";
  }
  
  // Technical specifications
  if (lowerMessage.includes('specifications') || lowerMessage.includes('specs') || 
      lowerMessage.includes('features') || lowerMessage.includes('battery') || 
      lowerMessage.includes('range') || lowerMessage.includes('charging') ||
      lowerMessage.includes('performance') || lowerMessage.includes('speed') ||
      lowerMessage.includes('mileage') || lowerMessage.includes('tech')) {
    return "Our cars have 153-516 mile range and fast charging (18-42 minutes for 0-80%). Ask about a specific car for detailed specs.";
  }
  
  // Warranty questions
  if (lowerMessage.includes('warranty') || lowerMessage.includes('guarantee') || 
      lowerMessage.includes('coverage') || lowerMessage.includes('protection') ||
      lowerMessage.includes('repair') || lowerMessage.includes('service') ||
      lowerMessage.includes('maintenance')) {
    return "8-year/100,000-mile battery warranty and 4-year/50,000-mile comprehensive coverage. Includes roadside assistance.";
  }
  
  // Deals and discounts
  if (lowerMessage.includes('deal') || lowerMessage.includes('discount') || 
      lowerMessage.includes('sale') || lowerMessage.includes('offer') ||
      lowerMessage.includes('promotion') || lowerMessage.includes('special') ||
      lowerMessage.includes('hot deals')) {
    return "Current deals: Cash back on Tesla Model 3 ($45k), 0% financing on Nissan Leaf ($32k), trade-in bonuses available. Check our Hot Deals page.";
  }
  
  // Comparison requests
  if (lowerMessage.includes('compare') || lowerMessage.includes('difference') || 
      lowerMessage.includes('better') || lowerMessage.includes('vs') ||
      lowerMessage.includes('which') || lowerMessage.includes('recommend')) {
    return "Budget option: Chevrolet Bolt EV ($28k). Best range: Lucid Air Dream (516 miles). Performance: Tesla Model 3. What's most important to you?";
  }
  
  // Charging questions
  if (lowerMessage.includes('charge') || lowerMessage.includes('plug') || 
      lowerMessage.includes('station') || lowerMessage.includes('home charging') ||
      lowerMessage.includes('fast charging') || lowerMessage.includes('supercharger')) {
    return "You can charge at home or use 50,000+ public stations. Home charging costs $0.10-0.20 per kWh. Fast charging takes 18-42 minutes.";
  }
  
  // Problems and support
  if (lowerMessage.includes('problem') || lowerMessage.includes('issue') || 
      lowerMessage.includes('trouble') || lowerMessage.includes('help') ||
      lowerMessage.includes('support') || lowerMessage.includes('broken') ||
      lowerMessage.includes('error') || lowerMessage.includes('not working')) {
    return "Try restarting your car first. For other issues, contact support@wattwheels.com or call 1-800-WATT-HELP (24/7 support).";
  }
  
  // Thank you responses
  if (lowerMessage.includes('thank') || lowerMessage.includes('thanks') || 
      lowerMessage.includes('appreciate')) {
    return "You're welcome! Ask me about any specific car or other questions.";
  }
  
  // Default response
  return "I can help with car info, prices, delivery, charging, and financing. Ask about a specific car like Tesla Model 3, Nissan Leaf, or BMW i3 for details.";
}

// POST /api/chatbot - Send message to chatbot
router.post('/', (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }
    
    const response = getBotResponse(message);
    
    res.json({
      message: 'Message received',
      response: response,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process message' });
  }
});

module.exports = router; 