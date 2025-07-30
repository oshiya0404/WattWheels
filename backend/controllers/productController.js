const productModel = require('../models/productModel');

const productController = {
  getAllProducts: (req, res) => {
    try {
      res.json(productModel.getAllProducts());
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  },

  getProductById: (req, res) => {
    try {
      const product = productModel.getProductById(req.params.id);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch product' });
    }
  },

  getProductsByCategory: (req, res) => {
    try {
      res.json(productModel.getProductsByCategory(req.params.category));
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  },

  createProduct: (req, res) => {
    try {
      const { name, description, price, category, imageUrl, stock } = req.body;
      
      if (!name || !description || !price || !category) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const product = productModel.createProduct(name, description, parseFloat(price), category, imageUrl, parseInt(stock) || 0);
      res.status(201).json({ message: 'Product created', product });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create product' });
    }
  },

  updateProduct: (req, res) => {
    try {
      const updates = req.body;
      if (updates.price) updates.price = parseFloat(updates.price);
      if (updates.stock) updates.stock = parseInt(updates.stock);
      
      const product = productModel.updateProduct(req.params.id, updates);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      
      res.json({ message: 'Product updated', product });
    } catch (error) {
      res.status(500).json({ error: 'Update failed' });
    }
  },

  deleteProduct: (req, res) => {
    try {
      const deleted = productModel.deleteProduct(req.params.id);
      if (!deleted) return res.status(404).json({ error: 'Product not found' });
      res.json({ message: 'Product deleted' });
    } catch (error) {
      res.status(500).json({ error: 'Delete failed' });
    }
  },

  updateStock: (req, res) => {
    try {
      const { stock } = req.body;
      if (!stock || stock < 0) return res.status(400).json({ error: 'Invalid stock' });
      
      const product = productModel.updateStock(req.params.id, parseInt(stock));
      if (!product) return res.status(404).json({ error: 'Product not found' });
      
      res.json({ message: 'Stock updated', product });
    } catch (error) {
      res.status(500).json({ error: 'Update failed' });
    }
  },

  searchProducts: (req, res) => {
    try {
      const { q } = req.query;
      if (!q) return res.status(400).json({ error: 'Query required' });
      
      const results = productModel.getAllProducts().filter(p => 
        p.name.toLowerCase().includes(q.toLowerCase()) || p.description.toLowerCase().includes(q.toLowerCase())
      );
      res.json(results);
    } catch (error) {
      res.status(500).json({ error: 'Search failed' });
    }
  }
};

module.exports = productController; 