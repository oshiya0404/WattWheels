import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import '../styles/ProductDetail.css';

import axios from 'axios';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [processingCart, setProcessingCart] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [ratingStats, setRatingStats] = useState(null);
  const [userHasReviewed, setUserHasReviewed] = useState(false);
  const [userReview, setUserReview] = useState(null);
  const [hoverRating, setHoverRating] = useState(0);
  const [newReview, setNewReview] = useState({
    rating: 5,
    comment: ''
  });
  
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);


  const ratingLabels = {
    1: "Poor - Not recommended",
    2: "Fair - Below expectations", 
    3: "Good - Meets expectations",
    4: "Very Good - Exceeds expectations",
    5: "Excellent - Outstanding!"
  };
  
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (!id) {
          setError('Product ID is required');
          return;
        }
        const productResponse = await axios.get(`/api/products/${id}`);
        const productData = productResponse.data.data || productResponse.data;
        
        if (!productData) {
          throw new Error('No product data received from API');
        }
        
        setProduct(productData);
        

        const reviewsResponse = await axios.get(`/api/reviews/product/${id}`);
        const reviewsData = reviewsResponse.data.data || reviewsResponse.data || [];
        setReviews(Array.isArray(reviewsData) ? reviewsData : []);
        
        if (user) {
          const userReview = reviewsData.find(review => review.userId === user.userId);
          setUserHasReviewed(!!userReview);
        }

        try {
          const statsResponse = await axios.get(`/api/reviews/product/${id}/stats`);
          setRatingStats(statsResponse.data);
        } catch (statsError) {
          console.log('Rating stats not available:', statsError);
        }
      } catch (err) {
        console.error('Error fetching product details:', err);
        setError('Failed to load product details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id, user]);
  
  const handleAddToCart = async () => {
    if (!user) {
      const goToLogin = window.confirm('Please sign in to add items to your cart. Do you want to go to the login page?');
      if (goToLogin) {
        navigate('/login');
      }
      return;
    }

    setProcessingCart(true);

    try {
      const result = await addToCart(product.id, 1);
      
      // Show toast notification
      const toast = document.createElement('div');
      toast.className = 'toast-notification ' + (result.success ? 'success' : 'error');
      toast.textContent = result.success ? '✅ Added to cart successfully!' : '❌ ' + (result.error || 'Failed to add to cart');
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => document.body.removeChild(toast), 300);
      }, 3000);
    } catch (error) {
      console.error('Add to cart error:', error);
    } finally {
      setProcessingCart(false);
    }
  };
  
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    if (!user) {
      const goToLogin = window.confirm('Please sign in to submit a review. Do you want to go to the login page?');
      if (goToLogin) {
        navigate('/login');
      }
      return;
    }

    setSubmittingReview(true);

    try {
      const token = localStorage.getItem('token');
      
      // Create new review
      await axios.post('/api/reviews', {
        productId: id,
        rating: newReview.rating,
        comment: newReview.comment
      }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      // Show success toast
      const toast = document.createElement('div');
      toast.className = 'toast-notification success';
      toast.textContent = '✅ Review submitted successfully!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => document.body.removeChild(toast), 300);
      }, 3000);

      setShowReviewForm(false);
      setNewReview({ rating: 5, comment: '' });
      
      // Refresh reviews and stats
      await refreshReviews();
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to submit review';
      
      // Show error toast
      const toast = document.createElement('div');
      toast.className = 'toast-notification error';
      toast.textContent = '❌ ' + errorMessage;
      document.body.appendChild(toast);
      
      setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => document.body.removeChild(toast), 300);
      }, 3000);
      
      console.error('Review submission error:', error);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/api/reviews/${reviewId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      alert('Review deleted successfully!');
      
      // Refresh reviews and stats
      await refreshReviews();
    } catch (error) {
      alert('Failed to delete review. Please try again.');
      console.error('Review deletion error:', error);
    }
  };

  const refreshReviews = async () => {
    try {
      const [reviewsResponse, statsResponse] = await Promise.all([
        axios.get(`/api/reviews/product/${id}`),
        axios.get(`/api/reviews/product/${id}/stats`).catch(() => null)
      ]);
      
      const reviewsData = reviewsResponse.data.data || reviewsResponse.data || [];
      setReviews(Array.isArray(reviewsData) ? reviewsData : []);
      
      // Update user review status
      if (user && Array.isArray(reviewsData)) {
        const userReviewData = reviewsData.find(review => review.userId === user.userId);
        setUserHasReviewed(!!userReviewData);
        setUserReview(userReviewData || null);
      }
      
      if (statsResponse) {
        setRatingStats(statsResponse.data);
      }
    } catch (error) {
      console.error('Error refreshing reviews:', error);
    }
  };

  const cancelReviewForm = () => {
    setShowReviewForm(false);
    setNewReview({ rating: 5, comment: '' });
    setHoverRating(0);
  };
  
  // Function to handle product image paths and provide fallback if needed
  const getProductImage = (product) => {
    // Map of product IDs to specific image filenames (URL encoded for spaces, absolute paths)
    const productImageMap = {
      1: '/assets/images/testa%20model%203.jpg',
      2: '/assets/images/nissan%20leaf.jpg',
      3: '/assets/images/bmw%20i3.jpg',
      4: '/assets/images/tesla%20model%20y.jpg',
      5: '/assets/images/chev%20bolt%20ev.jpg',
      6: '/assets/images/audi%20etron.jpg',
      7: '/assets/images/ford%20mustang.jpg',
      8: '/assets/images/volkswagen%20id.jpg',
      9: '/assets/images/hyundai%20ioniq.jpg',
      10: '/assets/images/lucid%20air.png',
    };
    
    // Use the mapped image if available, otherwise use the URL from database or a default
    if (productImageMap[product.id]) {
      return productImageMap[product.id];
    }
    
    // Fallback to database imageUrl if it exists
    if (product.imageUrl) {
      return product.imageUrl.startsWith('http') ? product.imageUrl : encodeURI(product.imageUrl);
    }
    
    // Final fallback to default image (using Tesla Model 3 as default)
    return '/assets/images/testa%20model%203.jpg';
  };
  
  // Error handler for image loading failures
  const handleImageError = (e) => {
    e.target.src = '/assets/images/testa%20model%203.jpg';
  };
  
  const renderStars = (rating, interactive = false, onRatingChange = null, showHover = false) => {
    const displayRating = showHover && hoverRating > 0 ? hoverRating : rating;
    
    return (
      <div className="star-rating-container">
        <div className="star-rating">
          {[1, 2, 3, 4, 5].map(star => (
            <span
              key={star}
              className={`star ${star <= displayRating ? 'filled' : ''} ${interactive ? 'interactive' : ''} ${interactive && hoverRating > 0 && star <= hoverRating ? 'hover-filled' : ''}`}
              onClick={interactive && onRatingChange ? () => onRatingChange(star) : undefined}
              onMouseEnter={interactive ? () => setHoverRating(star) : undefined}
              onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
              title={interactive ? ratingLabels[star] : ''}
            >
              ⭐
            </span>
          ))}
        </div>
        {interactive && (
          <div className="rating-label">
            {(hoverRating > 0 ? ratingLabels[hoverRating] : ratingLabels[rating]) || ''}
          </div>
        )}
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="product-detail-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>Loading vehicle details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (error || (!loading && !product)) {
    return (
      <div className="product-detail-page">
        <div className="container">
          <div className="error-container">
            <h3>Unable to load product</h3>
            <p>{error || 'Product not found.'}</p>

            <Link to="/products" className="btn btn-primary">
              Back to Products
            </Link>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="product-detail-page">
      <div className="container">
        <div className="page-header">
          <div className="breadcrumbs">
            <Link to="/products">Electric Cars</Link> / <span>{product.name}</span>
          </div>
          
          <h1 className="page-title">{product.name}</h1>
          <p className="page-subtitle">{product.category} Electric Vehicle</p>
        </div>
        
        <div className="product-detail-layout">
          <div className="product-detail-gallery">
            <div className="main-image-container">
              <img 
                src={getProductImage(product)} 
                alt={product.name}
                className="product-main-image"
                onError={handleImageError}
              />
            </div>
            <div className="product-category-badge">{product.category}</div>
          </div>
          
          <div className="product-detail-info">
            <div className="product-price-container">
              <span className="product-price-label">Price:</span>
              <span className="product-price">${product.price?.toLocaleString()}</span>
            </div>
            
            <div className="product-specs">
              <h3>Key Specifications</h3>
              <div className="specs-grid">
                <div className="spec-item">
                  <div className="spec-label">Range</div>
                  <div className="spec-value">{product.range || 'Up to 300'} miles</div>
                </div>
                <div className="spec-item">
                  <div className="spec-label">Acceleration</div>
                  <div className="spec-value">{product.acceleration || '5.8'}s (0-60 mph)</div>
                </div>
                <div className="spec-item">
                  <div className="spec-label">Top Speed</div>
                  <div className="spec-value">{product.topSpeed || '140'} mph</div>
                </div>
                <div className="spec-item">
                  <div className="spec-label">Battery</div>
                  <div className="spec-value">{product.battery || '75'} kWh</div>
                </div>
              </div>
            </div>
            
            <div className="product-description">
              <h3>Description</h3>
              <p>{product.description}</p>
            </div>
            
            <div className="product-actions">
              <button 
                onClick={handleAddToCart}
                className="btn btn-primary btn-lg"
                disabled={processingCart}
              >
                {processingCart ? (
                  <>
                    <span className="spinner-small"></span>
                    Adding to Cart...
                  </>
                ) : (
                  'Add to Cart'
                )}
              </button>
              <Link to="/loan-calculator" className="btn btn-outline btn-lg">
                Calculate Financing
              </Link>
            </div>
          </div>
        </div>
        
        <div className="product-detail-tabs">
          <div className="tab active">Product Reviews</div>
        </div>
        
        <div className="product-reviews-section">
          <div className="reviews-header">
            <div className="reviews-title-section">
              <h2>Customer Reviews</h2>
              {ratingStats && ratingStats.totalReviews > 0 && (
                <div className="rating-summary">
                  <div className="average-rating">
                    <span className="rating-number">{ratingStats.averageRating}</span>
                    <div className="rating-stars">
                      {renderStars(Math.round(ratingStats.averageRating))}
                    </div>
                    <span className="rating-count">({ratingStats.totalReviews} reviews)</span>
                  </div>
                </div>
              )}
            </div>
            
            <div className="review-actions">
              {user && !userHasReviewed && (
                <button 
                  className="btn btn-primary" 
                  onClick={() => setShowReviewForm(!showReviewForm)}
                  disabled={submittingReview}
                >
                  {showReviewForm ? 'Cancel' : 'Write a Review'}
                </button>
              )}
              {!user && (
                <button 
                  className="btn btn-primary" 
                  onClick={() => navigate('/login')}
                >
                  Sign in to Write a Review
                </button>
              )}
              {user && userHasReviewed && (
                <div className="user-review-actions">
                  <div className="user-reviewed-message">
                    <span>✅ You have reviewed this product</span>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {showReviewForm && (
            <div className="review-form-container">
              <div className="review-form-header">
                <h3>Write a Review</h3>
                <p>Share your experience with this electric vehicle</p>
              </div>
              <form onSubmit={handleSubmitReview} className="review-form">
                <div className="form-group">
                  <label>Your Rating *</label>
                  {renderStars(newReview.rating, true, (rating) => 
                    setNewReview(prev => ({ ...prev, rating })), true
                  )}
                  <small>Click on stars to rate this vehicle</small>
                </div>
                
                <div className="form-group">
                  <label>Your Review *</label>
                  <textarea
                    value={newReview.comment}
                    onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                    className="form-control"
                    rows="5"
                    placeholder="Share your experience with this vehicle. What did you like? What could be improved? How was the performance, comfort, and overall experience?"
                    required
                    minLength="10"
                    maxLength="1000"
                  />
                  <div className="character-count">
                    <span className={newReview.comment.length < 10 ? 'text-error' : 'text-success'}>
                      {newReview.comment.length}/1000 characters
                    </span>
                    {newReview.comment.length < 10 && (
                      <span className="text-error">(minimum 10 required)</span>
                    )}
                  </div>
                </div>
                
                <div className="form-actions">
                  <button 
                    type="button" 
                    className="btn btn-outline" 
                    onClick={cancelReviewForm}
                    disabled={submittingReview}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={!newReview.comment.trim() || newReview.comment.length < 10 || submittingReview}
                    title={newReview.comment.length < 10 ? `Please write at least ${10 - newReview.comment.length} more characters` : ''}
                  >
                    {submittingReview ? (
                      <>
                        <span className="spinner-small"></span>
                        Submitting...
                      </>
                    ) : (
                      'Submit Review'
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          {reviews.length === 0 ? (
            <div className="empty-reviews">
              <div className="empty-reviews-icon">⭐</div>
              <h3>No reviews yet</h3>
              <p>Be the first to share your experience with this electric vehicle!</p>
            </div>
          ) : (
            <div className="reviews-list">
              {reviews.map(review => (
                <div key={review.id} className="review-card">
                  <div className="review-header">
                    <div className="review-user-info">
                      <div className="review-user">
                        <span className="user-avatar">{(review.userName || 'A')[0].toUpperCase()}</span>
                        <span className="user-name">{review.userName || 'Anonymous'}</span>
                      </div>
                      <div className="review-date">{new Date(review.createdAt).toLocaleDateString()}</div>
                    </div>
                    {user && user.userId === review.userId && (
                      <button 
                        className="delete-btn"
                        onClick={() => handleDeleteReview(review.id)}
                        title="Delete review"
                      >
                        🗑️
                      </button>
                    )}
                  
                  </div>
                  <div className="review-rating">
                    {renderStars(review.rating)}
                    <span className="rating-text">({review.rating}/5)</span>
                  </div>
                  <div className="review-content">
                    <p>{review.comment}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;