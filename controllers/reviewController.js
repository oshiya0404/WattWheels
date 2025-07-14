const reviewModel = require('../models/reviewModel');
const productModel = require('../models/productModel');
const userModel = require('../models/userModel');

const reviewController = {
  // Get all reviews
  getAllReviews: (req, res) => {
    try {
      res.json(reviewModel.getAllReviews());
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch reviews' });
    }
  },

  // Get reviews by product ID
  getProductReviews: (req, res) => {
    try {
      const product = productModel.getProductById(req.params.productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      res.json(reviewModel.getReviewsByProductId(req.params.productId));
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch reviews' });
    }
  },

  // Get reviews by user ID
  getUserReviews: (req, res) => {
    try {
      res.json(reviewModel.getReviewsByUserId(req.user.userId));
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch reviews' });
    }
  },

  // Create new review
  createReview: (req, res) => {
    try {
      const { productId, rating, comment } = req.body;
      
      if (!productId || !rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Product ID and rating (1-5) required' });
      }
      
      const product = productModel.getProductById(productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      
      const user = userModel.getUserById(req.user.userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      
      const review = reviewModel.createReview(req.user.userId, productId, parseInt(rating), comment || '', user.name);
      if (!review) return res.status(400).json({ error: 'You already reviewed this product' });
      
      res.status(201).json({ message: 'Review created', review });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create review' });
    }
  },

  // Update review
  updateReview: (req, res) => {
    try {
      const { rating, comment } = req.body;
      const review = reviewModel.getReviewById(req.params.id);
      
      if (!review) return res.status(404).json({ error: 'Review not found' });
      if (review.userId !== req.user.userId) return res.status(403).json({ error: 'Access denied' });
      
      const updates = {};
      if (rating !== undefined) {
        if (rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5' });
        updates.rating = parseInt(rating);
      }
      if (comment !== undefined) updates.comment = comment;
      
      const updated = reviewModel.updateReview(req.params.id, updates);
      if (!updated) return res.status(404).json({ error: 'Review not found' });
      
      res.json({ message: 'Review updated', review: updated });
    } catch (error) {
      res.status(500).json({ error: 'Update failed' });
    }
  },

  // Delete review
  deleteReview: (req, res) => {
    try {
      const review = reviewModel.getReviewById(req.params.id);
      if (!review) return res.status(404).json({ error: 'Review not found' });
      if (review.userId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const deleted = reviewModel.deleteReview(req.params.id);
      if (!deleted) return res.status(404).json({ error: 'Review not found' });
      
      res.json({ message: 'Review deleted' });
    } catch (error) {
      res.status(500).json({ error: 'Delete failed' });
    }
  },

  // Get product rating statistics
  getProductRatingStats: (req, res) => {
    try {
      const product = productModel.getProductById(req.params.productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      res.json(reviewModel.getProductRatingStats(req.params.productId));
    } catch (error) {
      res.status(500).json({ error: 'Failed to get stats' });
    }
  },

  // Get review by ID
  getReviewById: (req, res) => {
    try {
      const review = reviewModel.getReviewById(req.params.id);
      if (!review) return res.status(404).json({ error: 'Review not found' });
      res.json(review);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch review' });
    }
  }
};

module.exports = reviewController; 
reviewController.js
5 KB