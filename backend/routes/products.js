const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.get('/', productController.getAllProducts);
router.get('/search', productController.searchProducts);
router.get('/low-stock', authenticateToken, requireAdmin, productController.getLowStockProducts);
router.get('/category/:category', productController.getProductsByCategory);
router.get('/:id', productController.getProductById);

router.post('/', authenticateToken, requireAdmin, productController.createProduct);
router.put('/:id', authenticateToken, requireAdmin, productController.updateProduct);
router.put('/:id/stock', authenticateToken, requireAdmin, productController.updateStock);
router.delete('/:id', authenticateToken, requireAdmin, productController.deleteProduct);

module.exports = router; 