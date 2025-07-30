import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import '../styles/Cart.css';

const Cart = () => {
  const { items, total, updateQuantity, removeFromCart, clearCart, loading } = useContext(CartContext);
  const navigate = useNavigate();

  const cartTotal = total || (items.reduce((sum, item) => sum + (item.price * item.quantity), 0));

  const handleUpdateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, quantity);
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      alert('Your cart is empty - add some cars to get started!');
      return;
    }
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading your cart...</p>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Your Cart</h1>
          <p className="page-subtitle">Review your selected electric vehicles</p>
        </div>
        
        {items.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is waiting for you</h2>
            <p>Ready to find your perfect electric car? Browse our collection and add your favorites!</p>
            <Link to="/products" className="btn btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              <h3>Selected Vehicles ({items.length})</h3>
              {items.map(item => (
                <div key={item.productId || item.id} className="cart-item">
                  <img
                    src={item.productImageUrl || item.imageUrl || '/api/placeholder/100/100'}
                    alt={item.productName || item.name}
                    className="cart-item-image"
                  />
                  <div className="cart-item-info">
                    <h3>{item.productName || item.name}</h3>
                    <p className="item-price">${item.price?.toLocaleString()}</p>
                  </div>
                  <div className="cart-item-controls">
                    <div className="quantity-control">
                      <label>Quantity</label>
                      <button
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                        className="btn btn-small"
                      >
                        -
                      </button>
                      <span className="quantity">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                        className="btn btn-small"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="btn btn-danger btn-small"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="cart-summary">
              <h3>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>${cartTotal.toLocaleString()}</span>
              </div>
              <div className="summary-row">
                <span>Delivery:</span>
                <span>Free</span>
              </div>
              <div className="summary-row">
                <span>Preparation:</span>
                <span>Included</span>
              </div>
              <div className="summary-row total">
                <span>Total:</span>
                <span>${cartTotal.toLocaleString()}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="btn btn-primary btn-large"
              >
                Continue to Checkout
              </button>
              <div className="cart-actions">
                <Link to="/products" className="btn btn-outline">
                  Keep Shopping
                </Link>
                <button
                  onClick={clearCart}
                  className="btn btn-text"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart; 