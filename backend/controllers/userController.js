const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userDAO = require('../models/userDAO');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const userController = {
  register: async (req, res) => {
    try {
      const { firstName, lastName, email, password, role } = req.body;
      
      if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Invalid email format' });
      }
      
      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }
      
      const existingUser = await userDAO.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      const fullName = `${firstName} ${lastName}`;
      const user = await userDAO.createUser(fullName, email, hashedPassword, role);
      
      const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      
      const { password: _, ...userResponse } = user;
      
      res.status(201).json({ 
        success: true, 
        data: { user: userResponse, token }, 
        message: 'User registered successfully' 
      });
    } catch (error) {
      console.log('Registration error:', error);
      res.status(500).json({ error: error.message || 'Registration failed' });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
      }
      
      const user = await userDAO.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const passwordMatch = await bcrypt.compare(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      
      const { password: _, ...userResponse } = user;
      
      res.json({ 
        success: true, 
        data: { user: userResponse, token }, 
        message: 'Login successful' 
      });
    } catch (error) {
      console.log('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  },

  getProfile: async (req, res) => {
    try {
      const user = await userDAO.getUserById(req.user.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const { password: _, ...userResponse } = user;
      res.json({ success: true, data: userResponse, message: 'Profile retrieved successfully' });
    } catch (error) {
      console.log('Error getting profile:', error);
      res.status(500).json({ error: 'Failed to get profile' });
    }
  },

  updateProfile: async (req, res) => {
    try {
      const updates = { ...req.body };
      
      if (updates.password) {
        updates.password = await bcrypt.hash(updates.password, 10);
      }
      
      const user = await userDAO.updateUser(req.user.userId, updates);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const { password: _, ...userResponse } = user;
      res.json({ success: true, data: userResponse, message: 'Profile updated successfully' });
    } catch (error) {
      console.log('Error updating profile:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  },

  getAllUsers: async (req, res) => {
    try {
      const users = await userDAO.getAllUsers();
      
      const usersResponse = users.map(user => {
        const { password: _, ...userResponse } = user;
        return userResponse;
      });
      
      res.json({ success: true, data: usersResponse, message: 'Users retrieved successfully' });
    } catch (error) {
      console.log('Error getting users:', error);
      res.status(500).json({ error: 'Failed to get users' });
    }
  },

  deleteUser: async (req, res) => {
    try {
      const deleted = await userDAO.deleteUser(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ message: 'User deleted successfully' });
    } catch (error) {
      console.log('Error deleting user:', error);
      res.status(500).json({ error: 'Failed to delete user' });
    }
  }
};

module.exports = userController;
