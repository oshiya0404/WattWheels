const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.get('/', reviewController.getAllReviews);
router.get('/recent', reviewController.getRecentReviews);
router.get('/rating/:rating', reviewController.getReviewsByRating);
router.get('/product/:productId', reviewController.getProductReviews);
router.get('/product/:productId/stats', reviewController.getProductRatingStats);
router.get('/:id', reviewController.getReviewById);

router.post('/', authenticateToken, reviewController.createReview);
router.get('/user', authenticateToken, reviewController.getUserReviews);
router.put('/:id', authenticateToken, reviewController.updateReview);
router.delete('/:id', authenticateToken, reviewController.deleteReview);

module.exports = router; 