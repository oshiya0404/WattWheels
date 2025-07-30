import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import axios from 'axios';
import OrderConfirmation from '../components/OrderConfirmation';
import '../styles/OrderConfirmation.css';
import '../styles/Checkout.css';

const Checkout = () => {
  const { items, total, clearCart } = useContext(CartContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    cardNumber: '',
    expiryDate: '',
    cvv: ''
  });
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [orderId, setOrderId] = useState(null);


  const cartTotal = total || (items.reduce((sum, item) => sum + (item.price * item.quantity), 0));

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        shippingAddress: {
          fullName: formData.fullName,
          email: formData.email,
          address: formData.address,
          city: formData.city,
          zipCode: formData.zipCode
        },
        paymentMethod: {
          type: 'credit_card',
          cardNumber: formData.cardNumber.replace(/\s/g, ''),
          expiryDate: formData.expiryDate,
          cvv: formData.cvv
        }
      };

      const response = await axios.post('/api/orders', orderData);
      
      clearCart();
      
      setOrderId(response.data.order?.id);
      setShowConfirmation(true);
    } catch (error) {
      console.error('Checkout error:', error);
      const errorMessage = error.response?.data?.error || 'Something went wrong. Please try again or contact support.';
      alert('Error: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      {showConfirmation && (
        <OrderConfirmation 
          orderId={orderId}
          onClose={() => {
            setShowConfirmation(false);
            navigate('/');
          }} 
        />
      )}
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Complete Your Order</h1>
          <p className="page-subtitle">You're almost there! Just a few more details to get your car.</p>
        </div>
        
        <div className="checkout-layout">
          <div className="checkout-form">
            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <h3>📍 Where should we deliver?</h3>
                <p className="section-note">We'll coordinate the perfect delivery time with you</p>
                
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="Your full name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="We'll send updates here"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Street Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="Street address"
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>City</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="City"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>ZIP Code</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="12345"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>💳 Payment Information</h3>
                <p className="section-note">Your payment details are secure and encrypted</p>
                
                <div className="form-group">
                  <label>Card Number</label>
                  <input
                    type="text"
                    name="cardNumber"
                    value={formData.cardNumber}
                    onChange={handleChange}
                    className="form-control"
                    placeholder="1234 5678 9012 3456"
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input
                      type="text"
                      name="expiryDate"
                      value={formData.expiryDate}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="MM/YY"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Security Code</label>
                    <input
                      type="text"
                      name="cvv"
                      value={formData.cvv}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="123"
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-large"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-small"></span>
                    Processing Your Order...
                  </>
                ) : (
                  `Complete Order • $${cartTotal.toLocaleString()}`
                )}
              </button>
            </form>
          </div>

          <div className="order-summary">
            <h3>Order Summary</h3>
            <div className="summary-items">
              {items.map(item => (
                <div key={item.productId || item.id} className="summary-item">
                  <span className="item-name">{item.productName || item.name}</span>
                  <span className="item-price">${item.price?.toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="summary-totals">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${cartTotal.toLocaleString()}</span>
              </div>
              <div className="summary-row">
                <span>Delivery & Setup</span>
                <span>Free</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span>${cartTotal.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="checkout-benefits">
              <h4>What's Included</h4>
              <ul>
                <li>Free white-glove delivery</li>
                <li>Professional vehicle setup</li>
                <li>Charging equipment guidance</li>
                <li>30-day satisfaction guarantee</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout; 