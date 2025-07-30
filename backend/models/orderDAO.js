const { v4: uuidv4 } = require('uuid');
const { dbUtils } = require('../db/sqlConfig');

const orderDAO = {
  getAllOrders: async () => {
    try {
      const orders = await dbUtils.all(`
        SELECT o.*, u.name as userName, u.email as userEmail
        FROM orders o
        JOIN users u ON o.userId = u.id
        ORDER BY o.createdAt DESC
      `);
      
      // Get items for each order
      for (const order of orders) {
        const items = await dbUtils.all(`
          SELECT oi.*, p.name as productName, p.imageUrl as productImageUrl
          FROM order_items oi
          JOIN products p ON oi.productId = p.id
          WHERE oi.orderId = ?
        `, [order.id]);
        order.items = items;
      }
      
      return orders;
    } catch (error) {
      console.log('Error getting all orders:', error);
      throw error;
    }
  },
  
  getOrderById: async (id) => {
    try {
      const order = await dbUtils.get(`
        SELECT o.*, u.name as userName, u.email as userEmail
        FROM orders o
        JOIN users u ON o.userId = u.id
        WHERE o.id = ?
      `, [id]);
      
      if (!order) {
        return null;
      }
      
      const items = await dbUtils.all(`
        SELECT oi.*, p.name as productName, p.imageUrl as productImageUrl
        FROM order_items oi
        JOIN products p ON oi.productId = p.id
        WHERE oi.orderId = ?
      `, [order.id]);
      
      return {
        ...order,
        items
      };
    } catch (error) {
      console.log('Error getting order by ID:', error);
      throw error;
    }
  },
  
  getOrdersByUserId: async (userId) => {
    try {
      const orders = await dbUtils.all(`
        SELECT * FROM orders 
        WHERE userId = ? 
        ORDER BY createdAt DESC
      `, [userId]);
      
      // Get items for each order
      for (const order of orders) {
        const items = await dbUtils.all(`
          SELECT oi.*, p.name as productName, p.imageUrl as productImageUrl
          FROM order_items oi
          JOIN products p ON oi.productId = p.id
          WHERE oi.orderId = ?
        `, [order.id]);
        order.items = items;
      }
      
      return orders;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  
  createOrder: async (userId, items, shippingAddress, paymentMethod) => {
    try {
      const orderId = uuidv4();
      const now = new Date().toISOString();
      
      const total = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
      
      await dbUtils.run(`
        INSERT INTO orders (id, userId, total, status, shippingAddress, paymentMethod, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [orderId, userId, total, 'pending', JSON.stringify(shippingAddress), paymentMethod, now, now]);
      
      for (const item of items) {
        const itemId = uuidv4();
        const itemTotal = item.quantity * item.price;
        
        await dbUtils.run(`
          INSERT INTO order_items (id, orderId, productId, productName, quantity, price, total, createdAt)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [itemId, orderId, item.productId, item.productName || `Product ${item.productId}`, item.quantity, item.price, itemTotal, now]);
      }
      
      return await orderDAO.getOrderById(orderId);
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  
  updateOrderStatus: async (id, status) => {
    try {
      const now = new Date().toISOString();
      
      const result = await dbUtils.run(`
        UPDATE orders SET status = ?, updatedAt = ? WHERE id = ?
      `, [status, now, id]);
      
      if (result.changes === 0) {
        return null;
      }
      
      return await orderDAO.getOrderById(id);
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  
  cancelOrder: async (id) => {
    try {
      const order = await orderDAO.getOrderById(id);
      if (!order || order.status !== 'pending') {
        return null;
      }
      
      return await orderDAO.updateOrderStatus(id, 'cancelled');
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  
  getOrderStats: async () => {
    try {
      const totalOrdersResult = await dbUtils.get(`
        SELECT COUNT(*) as totalOrders FROM orders
      `);
      
      const totalRevenueResult = await dbUtils.get(`
        SELECT COALESCE(SUM(total), 0) as totalRevenue 
        FROM orders 
        WHERE status != 'cancelled'
      `);
      
      const statusCountsResult = await dbUtils.all(`
        SELECT status, COUNT(*) as count 
        FROM orders 
        GROUP BY status
      `);
      
      const statusCounts = {};
      statusCountsResult.forEach(row => {
        statusCounts[row.status] = row.count;
      });
      
      return {
        totalOrders: totalOrdersResult.totalOrders,
        totalRevenue: totalRevenueResult.totalRevenue,
        statusCounts
      };
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  
  getRecentOrders: async (limit = 10) => {
    try {
      const orders = await dbUtils.all(`
        SELECT o.*, u.name as userName, u.email as userEmail
        FROM orders o
        JOIN users u ON o.userId = u.id
        ORDER BY o.createdAt DESC
        LIMIT ?
      `, [limit]);
      
      for (const order of orders) {
        const items = await dbUtils.all(`
          SELECT oi.*, p.name as productName, p.imageUrl as productImageUrl
          FROM order_items oi
          JOIN products p ON oi.productId = p.id
          WHERE oi.orderId = ?
        `, [order.id]);
        order.items = items;
      }
      
      return orders;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  
  getOrdersByStatus: async (status) => {
    try {
      const orders = await dbUtils.all(`
        SELECT o.*, u.name as userName, u.email as userEmail
        FROM orders o
        JOIN users u ON o.userId = u.id
        WHERE o.status = ?
        ORDER BY o.createdAt DESC
      `, [status]);
      
      // Get items for each order
      for (const order of orders) {
        const items = await dbUtils.all(`
          SELECT oi.*, p.name as productName, p.imageUrl as productImageUrl
          FROM order_items oi
          JOIN products p ON oi.productId = p.id
          WHERE oi.orderId = ?
        `, [order.id]);
        order.items = items;
      }
      
      return orders;
    } catch (error) {
      console.log('Error getting orders by status:', error);
      throw error;
    }
  }
};

module.exports = orderDAO; 