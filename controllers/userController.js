const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

const userController = {
  register: async (req, res) => {
    try {
      const { name, email, password, role } = req.body;
      
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
      }
      
      if (userModel.getUserByEmail(email)) {
        return res.status(400).json({ error: 'User already exists' });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = userModel.createUser(name, email, hashedPassword, role);
      const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      
      const { password: _, ...userResponse } = user;
      res.status(201).json({ message: 'User registered successfully', user: userResponse, token });
    } catch (error) {
      res.status(500).json({ error: 'Registration failed' });
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }
      
      const user = userModel.getUserByEmail(email);
      if (!user || !await bcrypt.compare(password, user.password)) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
      
      const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
      const { password: _, ...userResponse } = user;
      
      res.json({ message: 'Login successful', user: userResponse, token });
    } catch (error) {
      res.status(500).json({ error: 'Login failed' });
    }
  },

  getProfile: (req, res) => {
    try {
      const user = userModel.getUserById(req.user.userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      
      const { password: _, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get profile' });
    }
  },

  updateProfile: async (req, res) => {
    try {
      const updates = req.body;
      if (updates.password) {
        updates.password = await bcrypt.hash(updates.password, 10);
      }
      
      const user = userModel.updateUser(req.user.userId, updates);
      if (!user) return res.status(404).json({ error: 'User not found' });
      
      const { password: _, ...userResponse } = user;
      res.json({ message: 'Profile updated', user: userResponse });
    } catch (error) {
      res.status(500).json({ error: 'Update failed' });
    }
  },

  getAllUsers: (req, res) => {
    try {
      const users = userModel.getAllUsers().map(user => {
        const { password: _, ...userResponse } = user;
        return userResponse;
      });
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get users' });
    }
  },

  deleteUser: (req, res) => {
    try {
      const deleted = userModel.deleteUser(req.params.id);
      if (!deleted) return res.status(404).json({ error: 'User not found' });
      res.json({ message: 'User deleted' });
    } catch (error) {
      res.status(500).json({ error: 'Delete failed' });
    }
  }
};

module.exports = userController;
