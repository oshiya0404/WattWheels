const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');

const orderController = {
  // Create new order from cart
  createOrder: (req, res) => {
    try {
      const { shippingAddress, paymentMethod } = req.body;
      if (!shippingAddress || !paymentMethod) {
        return res.status(400).json({ error: 'Missing shipping address or payment method' });
      }
      
      const cart = cartModel.getCartByUserId(req.user.userId);
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
      }
      
      // Check stock and add product names
      const cartItems = cart.items.map(item => {
        const product = productModel.getProductById(item.productId);
        if (!product || product.stock < item.quantity) {
          throw new Error(`Not enough stock for ${product?.name || 'product'}`);
        }
        return { ...item, productName: product.name };
      });
      
      const order = orderModel.createOrder(req.user.userId, cartItems, shippingAddress, paymentMethod);
      
      // Update stock
      cart.items.forEach(item => {
        const product = productModel.getProductById(item.productId);
        productModel.updateStock(item.productId, product.stock - item.quantity);
      });
      
      cartModel.clearCart(req.user.userId);
      res.status(201).json({ message: 'Order created', order });
    } catch (error) {
      res.status(500).json({ error: error.message || 'Failed to create order' });
    }
  },

  // Get all orders for user
  getUserOrders: (req, res) => {
    try {
      res.json(orderModel.getOrdersByUserId(req.user.userId));
    } catch (error) {
      res.status(500).json({ error: 'Failed to get orders' });
    }
  },

  // Get order by ID
  getOrderById: (req, res) => {
    try {
      const order = orderModel.getOrderById(req.params.id);
      if (!order) return res.status(404).json({ error: 'Order not found' });
      if (order.userId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get order' });
    }
  },

  // Update order status (admin only)
  updateOrderStatus: (req, res) => {
    try {
      const { status } = req.body;
      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      
      const order = orderModel.updateOrderStatus(req.params.id, status);
      if (!order) return res.status(404).json({ error: 'Order not found' });
      res.json({ message: 'Order status updated', order });
    } catch (error) {
      res.status(500).json({ error: 'Update failed' });
    }
  },

  // Cancel order
  cancelOrder: (req, res) => {
    try {
      const order = orderModel.getOrderById(req.params.id);
      if (!order) return res.status(404).json({ error: 'Order not found' });
      if (order.userId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      if (order.status !== 'pending') {
        return res.status(400).json({ error: 'Only pending orders can be cancelled' });
      }
      
      const cancelled = orderModel.cancelOrder(req.params.id);
      if (cancelled) {
        // Restore stock
        order.items.forEach(item => {
          const product = productModel.getProductById(item.productId);
          if (product) productModel.updateStock(item.productId, product.stock + item.quantity);
        });
      }
      res.json({ message: 'Order cancelled', order: cancelled });
    } catch (error) {
      res.status(500).json({ error: 'Cancel failed' });
    }
  },

  // Get all orders (admin only)
  getAllOrders: (req, res) => {
    try {
      res.json(orderModel.getAllOrders());
    } catch (error) {
      res.status(500).json({ error: 'Failed to get orders' });
    }
  },

  // Get order statistics (admin only)
  getOrderStats: (req, res) => {
    try {
      res.json(orderModel.getOrderStats());
    } catch (error) {
      res.status(500).json({ error: 'Failed to get stats' });
    }
  }
};

module.exports = orderController; 