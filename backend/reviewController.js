const reviewDAO = require('../models/reviewDAO');
const productDAO = require('../models/productDAO');
const userDAO = require('../models/userDAO');

const reviewController = {
  getAllReviews: async (req, res) => {
    try {
      const reviews = await reviewDAO.getAllReviews();
      res.json({ success: true, data: reviews });
    } catch (error) {
      console.log('Get all reviews error:', error);
      res.status(500).json({ error: 'Failed to fetch reviews' });
    }
  },

  getProductReviews: async (req, res) => {
    try {
      const product = await productDAO.getProductById(req.params.productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      const reviews = await reviewDAO.getReviewsByProductId(req.params.productId);
      res.json({ success: true, data: reviews });
    } catch (error) {
      console.log('Get product reviews error:', error);
      res.status(500).json({ error: 'Failed to fetch reviews' });
    }
  },

  getUserReviews: async (req, res) => {
    try {
      const reviews = await reviewDAO.getReviewsByUserId(req.user.userId);
      res.json({ success: true, data: reviews });
    } catch (error) {
      console.log('Get user reviews error:', error);
      res.status(500).json({ error: 'Failed to fetch reviews' });
    }
  },

  createReview: async (req, res) => {
    try {
      const { productId, rating, comment } = req.body;
      
      if (!productId || !rating || rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Product ID and rating (1-5) required' });
      }
      
      const product = await productDAO.getProductById(productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      
      const user = await userDAO.getUserById(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const review = await reviewDAO.createReview(req.user.userId, productId, parseInt(rating), comment || '', user.name);
      if (!review) {
        return res.status(400).json({ error: 'You already reviewed this product' });
      }
      
      res.status(201).json({ message: 'Review created', review });
    } catch (error) {
      console.log('Create review error:', error);
      res.status(500).json({ error: 'Failed to create review' });
    }
  },

  updateReview: async (req, res) => {
    try {
      const { rating, comment } = req.body;
      const review = await reviewDAO.getReviewById(req.params.id);
      
      if (!review) {
        return res.status(404).json({ error: 'Review not found' });
      }
      if (review.userId !== req.user.userId) {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const updates = {};
      if (rating !== undefined) {
        if (rating < 1 || rating > 5) {
          return res.status(400).json({ error: 'Rating must be 1-5' });
        }
        updates.rating = parseInt(rating);
      }
      if (comment !== undefined) {
        updates.comment = comment;
      }
      
      const updated = await reviewDAO.updateReview(req.params.id, updates);
      if (!updated) {
        return res.status(404).json({ error: 'Review not found' });
      }
      
      res.json({ message: 'Review updated', review: updated });
    } catch (error) {
      console.log('Update review error:', error);
      res.status(500).json({ error: 'Update failed' });
    }
  },

  deleteReview: async (req, res) => {
    try {
      const review = await reviewDAO.getReviewById(req.params.id);
      if (!review) {
        return res.status(404).json({ error: 'Review not found' });
      }
      if (review.userId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      
      const deleted = await reviewDAO.deleteReview(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Review not found' });
      }
      
      res.json({ message: 'Review deleted' });
    } catch (error) {
      console.log('Delete review error:', error);
      res.status(500).json({ error: 'Delete failed' });
    }
  },

  getProductRatingStats: async (req, res) => {
    try {
      const product = await productDAO.getProductById(req.params.productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      const stats = await reviewDAO.getProductRatingStats(req.params.productId);
      res.json(stats);
    } catch (error) {
      console.log('Get product rating stats error:', error);
      res.status(500).json({ error: 'Failed to get stats' });
    }
  },

  getReviewById: async (req, res) => {
    try {
      const review = await reviewDAO.getReviewById(req.params.id);
      if (!review) {
        return res.status(404).json({ error: 'Review not found' });
      }
      res.json({ success: true, data: review });
    } catch (error) {
      console.log('Get review by ID error:', error);
      res.status(500).json({ error: 'Failed to fetch review' });
    }
  },

  getRecentReviews: async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const reviews = await reviewDAO.getRecentReviews(limit);
      res.json({ success: true, data: reviews });
    } catch (error) {
      console.log('Get recent reviews error:', error);
      res.status(500).json({ error: 'Failed to fetch recent reviews' });
    }
  },

  getReviewsByRating: async (req, res) => {
    try {
      const rating = parseInt(req.params.rating);
      if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be 1-5' });
      }
      const reviews = await reviewDAO.getReviewsByRating(rating);
      res.json({ success: true, data: reviews });
    } catch (error) {
      console.log('Get reviews by rating error:', error);
      res.status(500).json({ error: 'Failed to fetch reviews by rating' });
    }
  }
};

module.exports = reviewController; 