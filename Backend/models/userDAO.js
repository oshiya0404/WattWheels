const { dbUtils } = require('../db/sqlConfig');
const { v4: uuidv4 } = require('uuid');

const userDAO = {
  getAllUsers: async () => {
    try {
      return await dbUtils.all('SELECT * FROM users');
    } catch (error) {
      console.log('Error getting all users:', error);
      throw error;
    }
  },

  getUserById: async (id) => {
    try {
      return await dbUtils.get('SELECT * FROM users WHERE id = ?', [id]);
    } catch (error) {
      console.log('Error getting user by id:', error);
      throw error;
    }
  },

  getUserByEmail: async (email) => {
    try {
      return await dbUtils.get('SELECT * FROM users WHERE email = ?', [email]);
    } catch (error) {
      console.log('Error getting user by email:', error);
      throw error;
    }
  },
  
  createUser: async (name, email, password, role = 'customer') => {
    const nameParts = name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    try {
      const id = uuidv4();
      await dbUtils.run(`
        INSERT INTO users (id, firstName, lastName, name, email, password, role)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [id, firstName, lastName, name, email, password, role]);
      
      return await dbUtils.get('SELECT * FROM users WHERE id = ?', [id]);
    } catch (error) {
      console.log('Error creating user:', error);
      throw error;
    }
  },
  
  updateUser: async (id, updates) => {
    try {
      const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
      const values = Object.values(updates);
      values.push(id);
      
      await dbUtils.run(`UPDATE users SET ${fields} WHERE id = ?`, values);
      return await dbUtils.get('SELECT * FROM users WHERE id = ?', [id]);
    } catch (error) {
      console.log('Error updating user:', error);
      throw error;
    }
  },

  deleteUser: async (id) => {
    try {
      const result = await dbUtils.run('DELETE FROM users WHERE id = ?', [id]);
      return result.changes > 0;
    } catch (error) {
      console.log('Error deleting user:', error);
      throw error;
    }
  }
};

module.exports = userDAO;
