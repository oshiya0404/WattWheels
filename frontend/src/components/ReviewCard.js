import React from 'react';

const ReviewCard = ({ review, showProductName = false }) => {
  const renderStars = (rating) => {
    return (
      <div className="star-rating">
        {[1, 2, 3, 4, 5].map(star => (
          <span key={star} className={`star ${star <= rating ? 'filled' : ''}`}>
            ⭐
          </span>
        ))}
      </div>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="review-card">
      <div className="review-header">
        <div className="review-user-info">
          <div className="review-user">{review.userName || 'Anonymous'}</div>
          {showProductName && review.productName && (
            <div className="review-product">for {review.productName}</div>
          )}
        </div>
        <div className="review-date">{formatDate(review.createdAt)}</div>
      </div>
      
      <div className="review-rating">
        {renderStars(review.rating)}
      </div>
      
      <div className="review-content">
        <p>{review.comment}</p>
      </div>
    </div>
  );
};

export default ReviewCard;