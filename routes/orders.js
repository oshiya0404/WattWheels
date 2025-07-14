const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Specific routes first (to avoid conflicts with :id)
router.get('/my-orders', authenticateToken, orderController.getUserOrders);
router.get('/admin/stats', authenticateToken, requireAdmin, orderController.getOrderStats);

// User routes (require authentication)
router.post('/', authenticateToken, orderController.createOrder);
router.get('/:id', authenticateToken, orderController.getOrderById);
router.put('/:id/cancel', authenticateToken, orderController.cancelOrder);

// Admin routes
router.get('/', authenticateToken, requireAdmin, orderController.getAllOrders);
router.put('/:id/status', authenticateToken, requireAdmin, orderController.updateOrderStatus);

module.exports = router; 