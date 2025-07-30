import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/OrderConfirmation.css';

const OrderConfirmation = ({ orderId, onClose }) => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
    if (onClose) {
      onClose();
    }
  };

  const formattedOrderId = orderId?.slice(-8) || 'Unknown';
  
  const currentDate = new Date();
  const deliveryDate = new Date(currentDate.setDate(currentDate.getDate() + 14));
  const deliveryDateFormatted = deliveryDate.toLocaleDateString('en-US', { 
    weekday: 'long',
    month: 'long', 
    day: 'numeric'
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="order-confirmation-modal" onClick={e => e.stopPropagation()}>
        <div className="confirmation-header">
          <div className="confirmation-icon">✅</div>
          <h2 className="confirmation-title">Order Confirmed!</h2>
          <p>Thank you for choosing WattWheels</p>
        </div>

        <div className="order-details">
          <div className="detail-row">
            <span className="detail-label">Order ID:</span>
            <span className="detail-value">#{formattedOrderId}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Estimated Delivery:</span>
            <span className="detail-value">{deliveryDateFormatted}</span>
          </div>
        </div>

        <div className="confirmation-message">
          <p>We've received your order and our team will be in touch soon to coordinate delivery details.</p>
          <p>You'll also receive a confirmation email with your order details.</p>
        </div>

        <div className="confirmation-buttons">
          <button className="home-button" onClick={handleGoHome}>
            Return to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
