const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.post('/', authenticateToken, orderController.createOrder);
router.get('/my-orders', authenticateToken, orderController.getUserOrders);
router.get('/:id', authenticateToken, orderController.getOrderById);
router.put('/:id/cancel', authenticateToken, orderController.cancelOrder);

router.get('/', authenticateToken, requireAdmin, orderController.getAllOrders);
router.put('/:id/status', authenticateToken, requireAdmin, orderController.updateOrderStatus);
router.get('/admin/stats', authenticateToken, requireAdmin, orderController.getOrderStats);
router.get('/admin/recent', authenticateToken, requireAdmin, orderController.getRecentOrders);
router.get('/admin/status/:status', authenticateToken, requireAdmin, orderController.getOrdersByStatus);

module.exports = router; 