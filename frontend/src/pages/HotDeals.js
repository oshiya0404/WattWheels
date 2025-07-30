import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import '../styles/HotDeals.css';

const HotDeals = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({});
  const [reverseCounters, setReverseCounters] = useState({});
  
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    loadDeals();
    const timer = setInterval(updateCountdowns, 1000);
    return () => clearInterval(timer);
  }, []);

  const loadDeals = async () => {
    try {
      const mockDeals = [
        {
          id: "deal-1",
          name: "Tesla Model 3 Standard Range",
          description: "America's best-selling electric sedan with autopilot included. Experience the future of driving with this sleek, high-performance vehicle.",
          category: "Sedan",
          originalPrice: 45000,
          discountedPrice: 37900,
          savings: 7100,
          imageUrl: "assets/images/testa model 3.jpg",
          dealEndsAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          features: ["Autopilot", "267 mi range", "0-60 in 5.8s"],
          stock: 0
        },
        {
          id: "deal-2", 
          name: "Nissan Leaf SV Plus",
          description: "Affordable family EV with proven reliability. Enjoy emission-free driving with this practical and eco-friendly hatchback.",
          category: "Hatchback",
          originalPrice: 38000,
          discountedPrice: 31900,
          savings: 6100,
          imageUrl: "assets/images/nissan leaf.jpg",
          dealEndsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          features: ["226 mi range", "Fast charging", "e-Pedal driving"],
          stock: 3
        }
      ];
      
      setDeals(mockDeals);
    } catch (error) {
      console.error('Error loading deals:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateCountdowns = () => {
    const newTimeLeft = {};
    const newReverseCounters = { ...reverseCounters };
    
    deals.forEach(deal => {
      const now = new Date().getTime();
      const dealEnd = new Date(deal.dealEndsAt).getTime();
      const difference = dealEnd - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        newTimeLeft[deal.id] = { days, hours, minutes, seconds };
      } else {
        newTimeLeft[deal.id] = null;
        
        // Initialize reverse counter if not exists
        if (!newReverseCounters[deal.id]) {
          newReverseCounters[deal.id] = {
            hours: 23,
            minutes: 59,
            seconds: 59
          };
        } else {
          // Decrement reverse counter
          let { hours, minutes, seconds } = newReverseCounters[deal.id];
          
          if (seconds > 0) {
            seconds--;
          } else if (minutes > 0) {
            seconds = 59;
            minutes--;
          } else if (hours > 0) {
            seconds = 59;
            minutes = 59;
            hours--;
          } else {
            // Reset to 24 hours when it reaches 0
            hours = 23;
            minutes = 59;
            seconds = 59;
          }
          
          newReverseCounters[deal.id] = { hours, minutes, seconds };
        }
      }
    });
    
    setTimeLeft(newTimeLeft);
    setReverseCounters(newReverseCounters);
  };

  const showToast = (message, type = 'success') => {
    const toast = document.createElement('div');
    toast.className = `toast-notification ${type}`;
    toast.innerHTML = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = 1;
      toast.style.transform = 'translateY(0)';
    }, 10);
    
    setTimeout(() => {
      toast.style.opacity = 0;
      toast.style.transform = 'translateY(-20px)';
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 3000);
  };

  const handleAddToCart = async (dealId) => {
    if (!user) {
      showToast('Please sign in to add items to your cart', 'warning');
      return;
    }
    
    const deal = deals.find(d => d.id === dealId);
    
    if (deal && deal.stock <= 0) {
      showToast('❌ Sorry, this item is out of stock!', 'error');
      return;
    }

    try {
      await addToCart(dealId, 1);
      showToast('🎉 Deal added to cart!');
    } catch (error) {
      showToast('Sorry, something went wrong. Please try again.', 'error');
    }
  };

  const formatCountdown = (time, dealId) => {
    if (!time) {
      // Show reverse counter
      const reverseTime = reverseCounters[dealId];
      if (reverseTime) {
        return `${reverseTime.hours}h ${reverseTime.minutes}m ${reverseTime.seconds}s`;
      }
      return "23h 59m 59s";
    }
    
    if (time.days > 0) {
      return `${time.days}d ${time.hours}h ${time.minutes}m`;
    } else if (time.hours > 0) {
      return `${time.hours}h ${time.minutes}m ${time.seconds}s`;
    } else {
      return `${time.minutes}m ${time.seconds}s`;
    }
  };

  if (loading) {
    return (
      <div className="hot-deals-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner">
              <div className="spinner"></div>
              <div className="loading-text">
                <h3>Finding the hottest deals for you...</h3>
                <p>Just a moment while we load our best offers</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="hot-deals-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title"><span className="emoji-icon">🔥</span>Hot Deals</h1>
          <p className="page-subtitle">
            Two exclusive limited-time offers on our best-selling EVs
          </p>
        </div>
        
        <div className="deals-grid">
          {deals.map(deal => (
            <div key={deal.id} className="deal-card">
              
              <div className="product-image">
                <img
                  src={deal.imageUrl}
                  alt={deal.name}
                  onError={(e) => {
                    e.target.src = '/assets/images/testa%20model%203.jpg';
                  }}
                />
              </div>
              
              <div className="deal-info">
                <div className="deal-category">{deal.category}</div>
                <h3 className="deal-title">{deal.name}</h3>
                <p className="deal-description">{deal.description}</p>
                
                <div className="deal-features">
                  {deal.features.map((feature, index) => (
                    <span key={index} className="feature-tag">
                      {feature}
                    </span>
                  ))}
                </div>
                
                <div className="deal-pricing">
                  <div className="price-container">
                    <span className="original-price">${deal.originalPrice.toLocaleString()}</span>
                    <span className="discounted-price">${deal.discountedPrice.toLocaleString()}</span>
                  </div>
                  <div className="savings">
                    Save ${deal.savings.toLocaleString()}
                  </div>
                </div>
                
                <div className="deal-timer">
                  <div className="timer-label">⏰ Deal ends in:</div>
                  <div className="countdown">
                    {formatCountdown(timeLeft[deal.id], deal.id)}
                  </div>
                </div>
                
                <div className="deal-actions">
                  <Link to={`/product/${deal.id}`} className="btn btn-outline btn-small">
                    Learn More
                  </Link>
                  <button 
                    onClick={() => handleAddToCart(deal.id)}
                    className="btn btn-primary btn-small"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="deals-footer">
          <div className="footer-content">
            <h3>Ready to go electric?</h3>
            <p>These exclusive deals won't last long. Need financing help or have questions? We're here to assist you.</p>
            <div className="footer-actions">
              <Link to="/loan-calculator" className="btn btn-outline">
                💰 Calculate Payment
              </Link>
              <Link to="/products" className="btn btn-primary">
                🚗 Browse All Cars
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotDeals; 