const productDAO = require('../models/productDAO');

const productController = {
  getAllProducts: async (req, res) => {
    try {
      const products = await productDAO.getAllProducts();
      res.json({ success: true, data: products, message: 'Products retrieved successfully' });
    } catch (error) {
      console.log('Error getting products:', error);
      res.status(500).json({ error: 'Failed to get products' });
    }
  },

  getProductById: async (req, res) => {
    try {
      const product = await productDAO.getProductById(req.params.id);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json(product);
    } catch (error) {
      console.log('Error getting product:', error);
      res.status(500).json({ error: 'Failed to get product' });
    }
  },

  getProductsByCategory: async (req, res) => {
    try {
      const products = await productDAO.getProductsByCategory(req.params.category);
      res.json({ success: true, data: products });
    } catch (error) {
      console.log('Error getting products by category:', error);
      res.status(500).json({ error: 'Failed to get products by category' });
    }
  },

  createProduct: async (req, res) => {
    try {
      const { name, description, price, category, imageUrl, stock } = req.body;
      
      if (!name || !description || !price || !category) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const product = await productDAO.createProduct(
        name, 
        description, 
        parseFloat(price), 
        category, 
        imageUrl, 
        parseInt(stock) || 0
      );
      
      res.status(201).json({ message: 'Product created successfully', product });
    } catch (error) {
      console.log('Error creating product:', error);
      res.status(400).json({ error: error.message || 'Failed to create product' });
    }
  },

  updateProduct: async (req, res) => {
    try {
      const updates = { ...req.body };
      if (updates.price) {
        updates.price = parseFloat(updates.price);
      }
      if (updates.stock) {
        updates.stock = parseInt(updates.stock);
      }
      
      const product = await productDAO.updateProduct(req.params.id, updates);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      
      res.json({ message: 'Product updated successfully', product });
    } catch (error) {
      console.log('Error updating product:', error);
      res.status(500).json({ error: 'Failed to update product' });
    }
  },

  deleteProduct: async (req, res) => {
    try {
      const deleted = await productDAO.deleteProduct(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json({ message: 'Product deleted successfully' });
    } catch (error) {
      console.log('Error deleting product:', error);
      res.status(500).json({ error: 'Failed to delete product' });
    }
  },

  updateStock: async (req, res) => {
    try {
      const { stock } = req.body;
      if (stock === undefined || stock < 0) {
        return res.status(400).json({ error: 'Invalid stock value' });
      }
      
      const product = await productDAO.updateStock(req.params.id, parseInt(stock));
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      
      res.json({ message: 'Stock updated successfully', product });
    } catch (error) {
      console.log('Error updating stock:', error);
      res.status(500).json({ error: 'Failed to update stock' });
    }
  },

  searchProducts: async (req, res) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ error: 'Search query required' });
      }
      
      const results = await productDAO.searchProducts(q);
      res.json({ success: true, data: results, message: 'Search completed successfully' });
    } catch (error) {
      console.log('Error searching products:', error);
      res.status(500).json({ error: 'Failed to search products' });
    }
  },

  getLowStockProducts: async (req, res) => {
    try {
      const threshold = parseInt(req.query.threshold) || 5;
      const products = await productDAO.getLowStockProducts(threshold);
      res.json({ success: true, data: products });
    } catch (error) {
      console.log('Get low stock products error:', error);
      res.status(500).json({ error: 'Failed to fetch low stock products' });
    }
  }
};

module.exports = productController; 