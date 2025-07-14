const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');

const cartController = {
  getCart: (req, res) => {
    try {
      const cart = cartModel.getCartByUserId(req.user.userId);
      res.json(cart || { id: null, userId: req.user.userId, items: [], total: 0 });
    } catch (error) {
      res.status(500).json({ error: 'Failed to get cart' });
    }
  },

  addToCart: (req, res) => {
    try {
      const { productId, quantity } = req.body;
      
      if (!productId || !quantity || quantity <= 0) {
        return res.status(400).json({ error: 'Invalid product or quantity' });
      }
      
      const product = productModel.getProductById(productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      if (product.stock < quantity) return res.status(400).json({ error: 'Not enough stock' });
      
      const cart = cartModel.addToCart(req.user.userId, productId, quantity, product.price);
      res.json({ message: 'Added to cart', cart });
    } catch (error) {
      res.status(500).json({ error: 'Failed to add to cart' });
    }
  },

  updateCartItem: (req, res) => {
    try {
      const { productId, quantity } = req.body;
      
      if (!productId || quantity < 0) {
        return res.status(400).json({ error: 'Invalid input' });
      }
      
      const product = productModel.getProductById(productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      if (quantity > 0 && product.stock < quantity) return res.status(400).json({ error: 'Not enough stock' });
      
      const cart = cartModel.updateCartItem(req.user.userId, productId, quantity);
      if (!cart) return res.status(404).json({ error: 'Cart not found' });
      
      res.json({ message: 'Cart updated', cart });
    } catch (error) {
      res.status(500).json({ error: 'Update failed' });
    }
  },

  removeFromCart: (req, res) => {
    try {
      const cart = cartModel.removeFromCart(req.user.userId, req.params.productId);
      if (!cart) return res.status(404).json({ error: 'Cart or item not found' });
      res.json({ message: 'Item removed', cart });
    } catch (error) {
      res.status(500).json({ error: 'Remove failed' });
    }
  },

  clearCart: (req, res) => {
    try {
      const cart = cartModel.clearCart(req.user.userId);
      if (!cart) return res.status(404).json({ error: 'Cart not found' });
      res.json({ message: 'Cart cleared', cart });
    } catch (error) {
      res.status(500).json({ error: 'Clear failed' });
    }
  },

  getCartWithDetails: (req, res) => {
    try {
      const cart = cartModel.getCartByUserId(req.user.userId);
      if (!cart) return res.json({ id: null, userId: req.user.userId, items: [], total: 0 });
      
      const cartWithDetails = {
        ...cart,
        items: cart.items.map(item => ({
          ...item,
          product: productModel.getProductById(item.productId)
        }))
      };
      res.json(cartWithDetails);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get cart details' });
    }
  }
};

module.exports = cartController; 
cartController.js
4 KB