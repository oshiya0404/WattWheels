const orderDAO = require('../models/orderDAO');
const cartDAO = require('../models/cartDAO');
const productDAO = require('../models/productDAO');

const orderController = {
  createOrder: async (req, res) => {
    try {
      const { shippingAddress, paymentMethod } = req.body;
      if (!shippingAddress || !paymentMethod) {
        return res.status(400).json({ error: 'Missing shipping address or payment method' });
      }
      
      const cart = await cartDAO.getCartByUserId(req.user.userId);
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
      }
      
      const cartItems = [];
      for (const item of cart.items) {
        const product = await productDAO.getProductById(item.productId);
        if (!product || product.stock < item.quantity) {
          throw new Error(`Not enough stock for ${product?.name || 'product'}`);
        }
        cartItems.push({ ...item, productName: product.name });
      }
      
      const order = await orderDAO.createOrder(req.user.userId, cartItems, shippingAddress, paymentMethod);
      
      for (const item of cart.items) {
        const product = await productDAO.getProductById(item.productId);
        await productDAO.updateStock(item.productId, product.stock - item.quantity);
      }
      
      await cartDAO.clearCart(req.user.userId);
      res.status(201).json({ message: 'Order created', order });
    } catch (error) {
      console.log('Create order error:', error);
      res.status(500).json({ error: error.message || 'Failed to create order' });
    }
  },

  getUserOrders: async (req, res) => {
    try {
      const orders = await orderDAO.getOrdersByUserId(req.user.userId);
      res.json(orders);
    } catch (error) {
      console.log('Get user orders error:', error);
      res.status(500).json({ error: 'Failed to get orders' });
    }
  },

  getOrderById: async (req, res) => {
    try {
      const order = await orderDAO.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      if (order.userId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      res.json(order);
    } catch (error) {
      console.log('Get order by ID error:', error);
      res.status(500).json({ error: 'Failed to get order' });
    }
  },

  updateOrderStatus: async (req, res) => {
    try {
      const { status } = req.body;
      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      
      const order = await orderDAO.updateOrderStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      res.json({ message: 'Order status updated', order });
    } catch (error) {
      console.log('Update order status error:', error);
      res.status(500).json({ error: 'Update failed' });
    }
  },

  cancelOrder: async (req, res) => {
    try {
      const order = await orderDAO.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      if (order.userId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      if (order.status !== 'pending') {
        return res.status(400).json({ error: 'Only pending orders can be cancelled' });
      }
      
      const cancelled = await orderDAO.cancelOrder(req.params.id);
      if (cancelled) {
        for (const item of order.items) {
          const product = await productDAO.getProductById(item.productId);
          if (product) {
            await productDAO.updateStock(item.productId, product.stock + item.quantity);
          }
        }
      }
      res.json({ message: 'Order cancelled', order: cancelled });
    } catch (error) {
      console.log('Cancel order error:', error);
      res.status(500).json({ error: 'Cancel failed' });
    }
  },

  getAllOrders: async (req, res) => {
    try {
      const orders = await orderDAO.getAllOrders();
      res.json(orders);
    } catch (error) {
      console.log('Get all orders error:', error);
      res.status(500).json({ error: 'Failed to get orders' });
    }
  },

  getOrderStats: async (req, res) => {
    try {
      const stats = await orderDAO.getOrderStats();
      res.json(stats);
    } catch (error) {
      console.log('Get order stats error:', error);
      res.status(500).json({ error: 'Failed to get stats' });
    }
  },

  getRecentOrders: async (req, res) => {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const orders = await orderDAO.getRecentOrders(limit);
      res.json(orders);
    } catch (error) {
      console.log('Get recent orders error:', error);
      res.status(500).json({ error: 'Failed to get recent orders' });
    }
  },

  getOrdersByStatus: async (req, res) => {
    try {
      const { status } = req.params;
      const orders = await orderDAO.getOrdersByStatus(status);
      res.json(orders);
    } catch (error) {
      console.log('Get orders by status error:', error);
      res.status(500).json({ error: 'Failed to get orders by status' });
    }
  }
};

module.exports = orderController; 