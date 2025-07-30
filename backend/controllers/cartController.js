<<<<<<< HEAD
const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');

const cartController = {
  getCart: (req, res) => {
    try {
      const cart = cartModel.getCartByUserId(req.user.userId);
      res.json(cart || { id: null, userId: req.user.userId, items: [], total: 0 });
    } catch (error) {
=======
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
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Failed to get cart' });
    }
  },

<<<<<<< HEAD
  addToCart: (req, res) => {
=======
  addToCart: async (req, res) => {
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
    try {
      const { productId, quantity } = req.body;
      
      if (!productId || !quantity || quantity <= 0) {
        return res.status(400).json({ error: 'Invalid product or quantity' });
      }
      
<<<<<<< HEAD
      const product = productModel.getProductById(productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      if (product.stock < quantity) return res.status(400).json({ error: 'Not enough stock' });
      
      const cart = cartModel.addToCart(req.user.userId, productId, quantity, product.price);
      res.json({ message: 'Added to cart', cart });
    } catch (error) {
=======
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
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Failed to add to cart' });
    }
  },

<<<<<<< HEAD
  updateCartItem: (req, res) => {
=======
  updateCartItem: async (req, res) => {
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
    try {
      const { productId, quantity } = req.body;
      
      if (!productId || quantity < 0) {
        return res.status(400).json({ error: 'Invalid input' });
      }
      
<<<<<<< HEAD
      const product = productModel.getProductById(productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      if (quantity > 0 && product.stock < quantity) return res.status(400).json({ error: 'Not enough stock' });
      
      const cart = cartModel.updateCartItem(req.user.userId, productId, quantity);
      if (!cart) return res.status(404).json({ error: 'Cart not found' });
      
      res.json({ message: 'Cart updated', cart });
    } catch (error) {
=======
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
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Update failed' });
    }
  },

<<<<<<< HEAD
  removeFromCart: (req, res) => {
    try {
      const cart = cartModel.removeFromCart(req.user.userId, req.params.productId);
      if (!cart) return res.status(404).json({ error: 'Cart or item not found' });
      res.json({ message: 'Item removed', cart });
    } catch (error) {
=======
  removeFromCart: async (req, res) => {
    try {
      const cart = await cartDAO.removeFromCart(req.user.userId, req.params.productId);
      if (!cart) {
        return res.status(404).json({ error: 'Cart or item not found' });
      }
      res.json({ message: 'Item removed', cart });
    } catch (error) {
      console.log('Remove from cart error:', error);
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Remove failed' });
    }
  },

<<<<<<< HEAD
  clearCart: (req, res) => {
    try {
      const cart = cartModel.clearCart(req.user.userId);
      if (!cart) return res.status(404).json({ error: 'Cart not found' });
      res.json({ message: 'Cart cleared', cart });
    } catch (error) {
=======
  clearCart: async (req, res) => {
    try {
      const cart = await cartDAO.clearCart(req.user.userId);
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      res.json({ message: 'Cart cleared', cart });
    } catch (error) {
      console.log('Clear cart error:', error);
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Clear failed' });
    }
  },

<<<<<<< HEAD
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
=======
  getCartWithDetails: async (req, res) => {
    try {
      const cart = await cartDAO.getCartByUserId(req.user.userId);
      if (!cart) {
        return res.json({ id: null, userId: req.user.userId, items: [], total: 0 });
      }
      
      res.json(cart);
    } catch (error) {
      console.log('Get cart with details error:', error);
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Failed to get cart details' });
    }
  }
};

module.exports = cartController; 