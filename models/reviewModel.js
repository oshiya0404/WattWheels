const { v4: uuidv4 } = require('uuid');

class Review {
  constructor(userId, productId, rating, comment, userName) {
    this.id = uuidv4();
    this.userId = userId;
    this.productId = productId;
    this.rating = rating; // 1-5 stars
    this.comment = comment;
    this.userName = userName;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
}

// In-memory storage for reviews
let reviews = [];

const reviewModel = {
  // Get all reviews
  getAllReviews: () => reviews,
  
  // Get review by ID
  getReviewById: (id) => reviews.find(review => review.id === id),
  
  // Get reviews by product ID
  getReviewsByProductId: (productId) => reviews.filter(review => review.productId === productId),
  
  // Get reviews by user ID
  getReviewsByUserId: (userId) => reviews.filter(review => review.userId === userId),
  
  // Create new review
  createReview: (userId, productId, rating, comment, userName) => {
    // Check if user already reviewed this product
    const existingReview = reviews.find(review => 
      review.userId === userId && review.productId === productId
    );
    
    if (existingReview) {
      return null; // User already reviewed this product
    }
    
    const newReview = new Review(userId, productId, rating, comment, userName);
    reviews.push(newReview);
    return newReview;
  },
  
  // Update review
  updateReview: (id, updates) => {
    const reviewIndex = reviews.findIndex(review => review.id === id);
    if (reviewIndex !== -1) {
      reviews[reviewIndex] = { ...reviews[reviewIndex], ...updates, updatedAt: new Date() };
      return reviews[reviewIndex];
    }
    return null;
  },
  
  // Delete review
  deleteReview: (id) => {
    const reviewIndex = reviews.findIndex(review => review.id === id);
    if (reviewIndex !== -1) {
      return reviews.splice(reviewIndex, 1)[0];
    }
    return null;
  },
  
  // Get product rating statistics
  getProductRatingStats: (productId) => {
    const productReviews = reviews.filter(review => review.productId === productId);
    
    if (productReviews.length === 0) {
      return {
        averageRating: 0,
        totalReviews: 0,
        ratingCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      };
    }
    
    const totalRating = productReviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = Math.round((totalRating / productReviews.length) * 10) / 10;
    
    const ratingCounts = productReviews.reduce((acc, review) => {
      acc[review.rating] = (acc[review.rating] || 0) + 1;
      return acc;
    }, { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
    
    return {
      averageRating,
      totalReviews: productReviews.length,
      ratingCounts
    };
  }
};

module.exports = reviewModel; 
reviewModel.js
3 KB