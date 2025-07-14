const { v4: uuidv4 } = require('uuid');

class OrderItem {
  constructor(productId, productName, quantity, price) {
    this.productId = productId;
    this.productName = productName;
    this.quantity = quantity;
    this.price = price;
    this.total = quantity * price;
  }
}

class Order {
  constructor(userId, items, shippingAddress, paymentMethod) {
    this.id = uuidv4();
    this.userId = userId;
    this.items = items;
    this.total = items.reduce((sum, item) => sum + item.total, 0);
    this.status = 'pending'; // pending, processing, shipped, delivered, cancelled
    this.shippingAddress = shippingAddress;
    this.paymentMethod = paymentMethod;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  updateStatus(newStatus) {
    this.status = newStatus;
    this.updatedAt = new Date();
  }
}

// In-memory storage for orders
let orders = [];

const orderModel = {
  // Get all orders
  getAllOrders: () => orders,
  
  // Get order by ID
  getOrderById: (id) => orders.find(order => order.id === id),
  
  // Get orders by user ID
  getOrdersByUserId: (userId) => orders.filter(order => order.userId === userId),
  
  // Create new order
  createOrder: (userId, cartItems, shippingAddress, paymentMethod) => {
    // Convert cart items to order items
    const orderItems = cartItems.map(item => new OrderItem(
      item.productId,
      item.productName || `Product ${item.productId}`,
      item.quantity,
      item.price
    ));
    
    const newOrder = new Order(userId, orderItems, shippingAddress, paymentMethod);
    orders.push(newOrder);
    return newOrder;
  },
  
  // Update order status
  updateOrderStatus: (id, status) => {
    const order = orders.find(order => order.id === id);
    if (order) {
      order.updateStatus(status);
      return order;
    }
    return null;
  },
  
  // Cancel order
  cancelOrder: (id) => {
    const order = orders.find(order => order.id === id);
    if (order && order.status === 'pending') {
      order.updateStatus('cancelled');
      return order;
    }
    return null;
  },
  
  // Get order statistics
  getOrderStats: () => {
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter(order => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0);
    
    const statusCounts = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {});
    
    return {
      totalOrders,
      totalRevenue,
      statusCounts
    };
  }
};

module.exports = orderModel; 