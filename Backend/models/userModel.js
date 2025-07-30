const { v4: uuidv4 } = require('uuid');

class User {
  constructor(name, email, password, role = 'customer') {
    this.id = uuidv4();
    this.name = name;
    this.email = email;
    this.password = password;
    this.role = role; // 'customer' or 'admin'
    this.createdAt = new Date();
  }
}

// In-memory storage for users
let users = [];

// Helper functions
const userModel = {
  // Get all users
  getAllUsers: () => users,
  
  // Get user by ID
  getUserById: (id) => users.find(user => user.id === id),
  
  // Get user by email
  getUserByEmail: (email) => users.find(user => user.email === email),
  
  // Create new user
  createUser: (name, email, password, role = 'customer') => {
    const newUser = new User(name, email, password, role);
    users.push(newUser);
    return newUser;
  },
  
  // Update user
  updateUser: (id, updates) => {
    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex !== -1) {
      users[userIndex] = { ...users[userIndex], ...updates };
      return users[userIndex];
    }
    return null;
  },
  
  // Delete user
  deleteUser: (id) => {
    const userIndex = users.findIndex(user => user.id === id);
    if (userIndex !== -1) {
      return users.splice(userIndex, 1)[0];
    }
    return null;
  }
};

module.exports = userModel;
