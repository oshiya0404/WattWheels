const cartDAO = require('../models/cartDAO');
const productDAO = require('../models/productDAO');

const cartController = {
  getCart: async (req, res) => {
    try {
      const cart = await cartDAO.getCartByUserId(req.user.userId);
      if (cart) {
        res.json(cart);
      } else {
        res.json({ id: null, userId: req.user.userId, items: [], total: 0 });
      }
    } catch (error) {
      console.log('Error getting cart:', error);
      res.status(500).json({ error: 'Failed to get cart' });
    }
  },

  addToCart: async (req, res) => {
    try {
      const { productId, quantity } = req.body;
      
      if (!productId || !quantity || quantity <= 0) {
        return res.status(400).json({ error: 'Invalid product or quantity' });
      }
      
      const product = await productDAO.getProductById(productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      if (product.stock < quantity) {
        return res.status(400).json({ error: 'Not enough stock' });
      }
      
      const cart = await cartDAO.addToCart(req.user.userId, productId, quantity, product.price);
      res.json({ message: 'Added to cart', cart });
    } catch (error) {
      console.log('Add to cart error:', error);
      res.status(500).json({ error: 'Failed to add to cart' });
    }
  },

  updateCartItem: async (req, res) => {
    try {
      const { productId, quantity } = req.body;
      
      if (!productId || quantity < 0) {
        return res.status(400).json({ error: 'Invalid input' });
      }
      
      const product = await productDAO.getProductById(productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      
      if (quantity > 0 && product.stock < quantity) {
        return res.status(400).json({ error: 'Not enough stock' });
      }
      
      const cart = await cartDAO.updateCartItem(req.user.userId, productId, quantity);
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      
      res.json({ message: 'Cart updated', cart });
    } catch (error) {
      console.log('Update cart item error:', error);
      res.status(500).json({ error: 'Update failed' });
    }
  },

  removeFromCart: async (req, res) => {
    try {
      const cart = await cartDAO.removeFromCart(req.user.userId, req.params.productId);
      if (!cart) {
        return res.status(404).json({ error: 'Cart or item not found' });
      }
      res.json({ message: 'Item removed', cart });
    } catch (error) {
      console.log('Remove from cart error:', error);
      res.status(500).json({ error: 'Remove failed' });
    }
  },

  clearCart: async (req, res) => {
    try {
      const cart = await cartDAO.clearCart(req.user.userId);
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      res.json({ message: 'Cart cleared', cart });
    } catch (error) {
      console.log('Clear cart error:', error);
      res.status(500).json({ error: 'Clear failed' });
    }
  },

  getCartWithDetails: async (req, res) => {
    try {
      const cart = await cartDAO.getCartByUserId(req.user.userId);
      if (!cart) {
        return res.json({ id: null, userId: req.user.userId, items: [], total: 0 });
      }
      
      res.json(cart);
    } catch (error) {
      console.log('Get cart with details error:', error);
      res.status(500).json({ error: 'Failed to get cart details' });
    }
  }
};

module.exports = cartController; 