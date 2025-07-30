<<<<<<< HEAD
const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');

const orderController = {
  // Create new order from cart
  createOrder: (req, res) => {
=======
const orderDAO = require('../models/orderDAO');
const cartDAO = require('../models/cartDAO');
const productDAO = require('../models/productDAO');

const orderController = {
  createOrder: async (req, res) => {
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
    try {
      const { shippingAddress, paymentMethod } = req.body;
      if (!shippingAddress || !paymentMethod) {
        return res.status(400).json({ error: 'Missing shipping address or payment method' });
      }
      
<<<<<<< HEAD
      const cart = cartModel.getCartByUserId(req.user.userId);
=======
      const cart = await cartDAO.getCartByUserId(req.user.userId);
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
      }
      
<<<<<<< HEAD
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
=======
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
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: error.message || 'Failed to create order' });
    }
  },

<<<<<<< HEAD
  // Get all orders for user
  getUserOrders: (req, res) => {
    try {
      res.json(orderModel.getOrdersByUserId(req.user.userId));
    } catch (error) {
=======
  getUserOrders: async (req, res) => {
    try {
      const orders = await orderDAO.getOrdersByUserId(req.user.userId);
      res.json(orders);
    } catch (error) {
      console.log('Get user orders error:', error);
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Failed to get orders' });
    }
  },

<<<<<<< HEAD
  // Get order by ID
  getOrderById: (req, res) => {
    try {
      const order = orderModel.getOrderById(req.params.id);
      if (!order) return res.status(404).json({ error: 'Order not found' });
=======
  getOrderById: async (req, res) => {
    try {
      const order = await orderDAO.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      if (order.userId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      res.json(order);
    } catch (error) {
<<<<<<< HEAD
=======
      console.log('Get order by ID error:', error);
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Failed to get order' });
    }
  },

<<<<<<< HEAD
  // Update order status (admin only)
  updateOrderStatus: (req, res) => {
=======
  updateOrderStatus: async (req, res) => {
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
    try {
      const { status } = req.body;
      const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
      
<<<<<<< HEAD
      const order = orderModel.updateOrderStatus(req.params.id, status);
      if (!order) return res.status(404).json({ error: 'Order not found' });
      res.json({ message: 'Order status updated', order });
    } catch (error) {
=======
      const order = await orderDAO.updateOrderStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      res.json({ message: 'Order status updated', order });
    } catch (error) {
      console.log('Update order status error:', error);
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Update failed' });
    }
  },

<<<<<<< HEAD
  // Cancel order
  cancelOrder: (req, res) => {
    try {
      const order = orderModel.getOrderById(req.params.id);
      if (!order) return res.status(404).json({ error: 'Order not found' });
=======
  cancelOrder: async (req, res) => {
    try {
      const order = await orderDAO.getOrderById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      if (order.userId !== req.user.userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied' });
      }
      if (order.status !== 'pending') {
        return res.status(400).json({ error: 'Only pending orders can be cancelled' });
      }
      
<<<<<<< HEAD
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
=======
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
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Cancel failed' });
    }
  },

<<<<<<< HEAD
  // Get all orders (admin only)
  getAllOrders: (req, res) => {
    try {
      res.json(orderModel.getAllOrders());
    } catch (error) {
=======
  getAllOrders: async (req, res) => {
    try {
      const orders = await orderDAO.getAllOrders();
      res.json(orders);
    } catch (error) {
      console.log('Get all orders error:', error);
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
      res.status(500).json({ error: 'Failed to get orders' });
    }
  },

<<<<<<< HEAD
  // Get order statistics (admin only)
  getOrderStats: (req, res) => {
    try {
      res.json(orderModel.getOrderStats());
    } catch (error) {
      res.status(500).json({ error: 'Failed to get stats' });
    }
=======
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
>>>>>>> d2f32ed33df01013c72be1f4bdd481acf587fb2b
  }
};

module.exports = orderController; 