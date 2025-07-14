const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Public routes (specific routes first, then generic :id route)
router.get('/', reviewController.getAllReviews);
router.get('/product/:productId', reviewController.getProductReviews);
router.get('/product/:productId/stats', reviewController.getProductRatingStats);
router.get('/:id', reviewController.getReviewById);

// User routes (require authentication)
router.post('/', authenticateToken, reviewController.createReview);
router.get('/user/my-reviews', authenticateToken, reviewController.getUserReviews);
router.put('/:id', authenticateToken, reviewController.updateReview);
router.delete('/:id', authenticateToken, reviewController.deleteReview);

module.exports = router; 