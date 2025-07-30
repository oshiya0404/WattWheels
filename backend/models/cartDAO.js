const { v4: uuidv4 } = require('uuid');
const { dbUtils } = require('../db/sqlConfig');

const cartDAO = {
  getCartByUserId: async (userId) => {
    try {
      const cart = await dbUtils.get('SELECT * FROM carts WHERE userId = ?', [userId]);
      if (!cart) return null;
      
      const items = await dbUtils.all(`
        SELECT ci.*, p.name as productName, p.imageUrl as productImageUrl
        FROM cart_items ci
        JOIN products p ON ci.productId = p.id
        WHERE ci.cartId = ?
      `, [cart.id]);
      
      return { ...cart, items };
    } catch (error) {
      console.log('Error getting cart by user ID:', error);
      throw error;
    }
  },
  
  createCart: async (userId) => {
    try {
      const id = uuidv4();
      await dbUtils.run(`
        INSERT INTO carts (id, userId, total)
        VALUES (?, ?, ?)
      `, [id, userId, 0]);
      
      const cart = await dbUtils.get('SELECT * FROM carts WHERE id = ?', [id]);
      return { ...cart, items: [] };
    } catch (error) {
      console.log('Error creating cart:', error);
      throw error;
    }
  },
  
  getOrCreateCart: async (userId) => {
    try {
      let cart = await cartDAO.getCartByUserId(userId);
      if (!cart) {
        cart = await cartDAO.createCart(userId);
      }
      return cart;
    } catch (error) {
      console.log('Error getting or creating cart:', error);
      throw error;
    }
  },
  
  addToCart: async (userId, productId, quantity, price) => {
    try {
      const cart = await cartDAO.getOrCreateCart(userId);
      
      const existingItem = await dbUtils.get(`
        SELECT * FROM cart_items WHERE cartId = ? AND productId = ?
      `, [cart.id, productId]);
      
      const now = new Date().toISOString();
      
      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        const newTotal = newQuantity * price;
        
        await dbUtils.run(`
          UPDATE cart_items SET quantity = ?, total = ? WHERE id = ?
        `, [newQuantity, newTotal, existingItem.id]);
      } else {
        const itemId = uuidv4();
        const total = quantity * price;
        
        await dbUtils.run(`
          INSERT INTO cart_items (id, cartId, productId, quantity, price, total, createdAt)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [itemId, cart.id, productId, quantity, price, total, now]);
      }
      
      await cartDAO.updateCartTotal(cart.id);
      
      return await cartDAO.getCartByUserId(userId);
    } catch (error) {
      console.log('Error adding to cart:', error);
      throw error;
    }
  },
  
  removeFromCart: async (userId, productId) => {
    try {
      const cart = await cartDAO.getCartByUserId(userId);
      if (!cart) {
        return null;
      }
      
      await dbUtils.run(`
        DELETE FROM cart_items WHERE cartId = ? AND productId = ?
      `, [cart.id, productId]);
      
      await cartDAO.updateCartTotal(cart.id);
      
      return await cartDAO.getCartByUserId(userId);
    } catch (error) {
      console.log('Error removing from cart:', error);
      throw error;
    }
  },
  
  updateCartItem: async (userId, productId, quantity) => {
    try {
      const cart = await cartDAO.getCartByUserId(userId);
      if (!cart) {
        return null;
      }
      
      if (quantity <= 0) {
        return await cartDAO.removeFromCart(userId, productId);
      }
      
      const item = await dbUtils.get(`
        SELECT * FROM cart_items WHERE cartId = ? AND productId = ?
      `, [cart.id, productId]);
      
      if (!item) {
        return null;
      }
      
      const newTotal = quantity * item.price;
      
      await dbUtils.run(`
        UPDATE cart_items SET quantity = ?, total = ? WHERE id = ?
      `, [quantity, newTotal, item.id]);
      
      await cartDAO.updateCartTotal(cart.id);
      
      return await cartDAO.getCartByUserId(userId);
    } catch (error) {
      console.log('Error updating cart item:', error);
      throw error;
    }
  },
  
  clearCart: async (userId) => {
    try {
      const cart = await cartDAO.getCartByUserId(userId);
      if (!cart) {
        return null;
      }
      
      await dbUtils.run(`
        DELETE FROM cart_items WHERE cartId = ?
      `, [cart.id]);
      
      await cartDAO.updateCartTotal(cart.id);
      
      return await cartDAO.getCartByUserId(userId);
    } catch (error) {
      console.log('Error clearing cart:', error);
      throw error;
    }
  },
  
  deleteCart: async (userId) => {
    try {
      const cart = await cartDAO.getCartByUserId(userId);
      if (!cart) {
        return null;
      }
      
      await dbUtils.run(`
        DELETE FROM carts WHERE id = ?
      `, [cart.id]);
      
      return cart;
    } catch (error) {
      console.log('Error deleting cart:', error);
      throw error;
    }
  },
  
  updateCartTotal: async (cartId) => {
    try {
      const result = await dbUtils.get(`
        SELECT COALESCE(SUM(total), 0) as total FROM cart_items WHERE cartId = ?
      `, [cartId]);
      
      const total = result.total || 0;
      const now = new Date().toISOString();
      
      await dbUtils.run(`
        UPDATE carts SET total = ?, updatedAt = ? WHERE id = ?
      `, [total, now, cartId]);
      
      return total;
    } catch (error) {
      console.log('Error updating cart total:', error);
      throw error;
    }
  }
};

module.exports = cartDAO; 