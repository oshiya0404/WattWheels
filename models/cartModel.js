const { v4: uuidv4 } = require('uuid');

class CartItem {
  constructor(productId, quantity, price) {
    this.productId = productId;
    this.quantity = quantity;
    this.price = price;
    this.total = quantity * price;
  }
}

class Cart {
  constructor(userId) {
    this.id = uuidv4();
    this.userId = userId;
    this.items = [];
    this.total = 0;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  addItem(productId, quantity, price) {
    const existingItem = this.items.find(item => item.productId === productId);
    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.total = existingItem.quantity * existingItem.price;
    } else {
      const newItem = new CartItem(productId, quantity, price);
      this.items.push(newItem);
    }
    this.calculateTotal();
    this.updatedAt = new Date();
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.productId !== productId);
    this.calculateTotal();
    this.updatedAt = new Date();
  }

  updateQuantity(productId, quantity) {
    const item = this.items.find(item => item.productId === productId);
    if (item) {
      if (quantity <= 0) {
        this.removeItem(productId);
      } else {
        item.quantity = quantity;
        item.total = item.quantity * item.price;
        this.calculateTotal();
        this.updatedAt = new Date();
      }
    }
  }

  calculateTotal() {
    this.total = this.items.reduce((sum, item) => sum + item.total, 0);
  }

  clear() {
    this.items = [];
    this.total = 0;
    this.updatedAt = new Date();
  }
}

// In-memory storage for carts
let carts = [];

const cartModel = {
  // Get cart by user ID
  getCartByUserId: (userId) => carts.find(cart => cart.userId === userId),
  
  // Create new cart
  createCart: (userId) => {
    const newCart = new Cart(userId);
    carts.push(newCart);
    return newCart;
  },
  
  // Get or create cart for user
  getOrCreateCart: (userId) => {
    let cart = carts.find(cart => cart.userId === userId);
    if (!cart) {
      cart = new Cart(userId);
      carts.push(cart);
    }
    return cart;
  },
  
  // Add item to cart
  addToCart: (userId, productId, quantity, price) => {
    const cart = cartModel.getOrCreateCart(userId);
    cart.addItem(productId, quantity, price);
    return cart;
  },
  
  // Remove item from cart
  removeFromCart: (userId, productId) => {
    const cart = cartModel.getCartByUserId(userId);
    if (cart) {
      cart.removeItem(productId);
      return cart;
    }
    return null;
  },
  
  // Update item quantity
  updateCartItem: (userId, productId, quantity) => {
    const cart = cartModel.getCartByUserId(userId);
    if (cart) {
      cart.updateQuantity(productId, quantity);
      return cart;
    }
    return null;
  },
  
  // Clear cart
  clearCart: (userId) => {
    const cart = cartModel.getCartByUserId(userId);
    if (cart) {
      cart.clear();
      return cart;
    }
    return null;
  },
  
  // Delete cart
  deleteCart: (userId) => {
    const cartIndex = carts.findIndex(cart => cart.userId === userId);
    if (cartIndex !== -1) {
      return carts.splice(cartIndex, 1)[0];
    }
    return null;
  }
};

module.exports = cartModel; 
