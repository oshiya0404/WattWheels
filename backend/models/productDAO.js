const { dbUtils } = require('../db/sqlConfig');
const { v4: uuidv4 } = require('uuid');

const productDAO = {
  getAllProducts: async () => {
    try {
      return await dbUtils.all('SELECT * FROM products ORDER BY createdAt DESC');
    } catch (error) {
      console.log('Error getting all products:', error);
      throw error;
    }
  },

  getProductById: async (id) => {
    try {
      return await dbUtils.get('SELECT * FROM products WHERE id = ?', [id]);
    } catch (error) {
      console.log('Error getting product by id:', error);
      throw error;
    }
  },

  getProductsByCategory: async (category) => {
    try {
      return await dbUtils.all('SELECT * FROM products WHERE category = ? ORDER BY createdAt DESC', [category]);
    } catch (error) {
      console.log('Error getting products by category:', error);
      throw error;
    }
  },

  createProduct: async (name, description, price, category, imageUrl, stock = 0) => {
    try {
      const id = uuidv4();
      await dbUtils.run(`
        INSERT INTO products (id, name, description, price, category, imageUrl, stock)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [id, name, description, price, category, imageUrl, stock]);
      
      return await dbUtils.get('SELECT * FROM products WHERE id = ?', [id]);
    } catch (error) {
      console.log('Error creating product:', error);
      throw error;
    }
  },

  updateProduct: async (id, updates) => {
    try {
      const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
      const values = Object.values(updates);
      values.push(id);
      
      await dbUtils.run(`UPDATE products SET ${fields} WHERE id = ?`, values);
      return await dbUtils.get('SELECT * FROM products WHERE id = ?', [id]);
    } catch (error) {
      console.log('Error updating product:', error);
      throw error;
    }
  },

  deleteProduct: async (id) => {
    try {
      const result = await dbUtils.run('DELETE FROM products WHERE id = ?', [id]);
      return result.changes > 0;
    } catch (error) {
      console.log('Error deleting product:', error);
      throw error;
    }
  },

  updateStock: async (id, quantity) => {
    try {
      await dbUtils.run('UPDATE products SET stock = ? WHERE id = ?', [quantity, id]);
      return await dbUtils.get('SELECT * FROM products WHERE id = ?', [id]);
    } catch (error) {
      console.log('Error updating stock:', error);
      throw error;
    }
  },

  searchProducts: async (query) => {
    try {
      return await dbUtils.all(`
        SELECT * FROM products 
        WHERE name LIKE ? OR description LIKE ? 
        ORDER BY createdAt DESC
      `, [`%${query}%`, `%${query}%`]);
    } catch (error) {
      console.log('Error searching products:', error);
      throw error;
    }
  },

  getLowStockProducts: async (threshold = 5) => {
    try {
      return await dbUtils.all(`
        SELECT * FROM products 
        WHERE stock <= ? 
        ORDER BY stock ASC
      `, [threshold]);
    } catch (error) {
      console.log('Error getting low stock products:', error);
      throw error;
    }
  }
};

module.exports = productDAO; 