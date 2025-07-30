const { v4: uuidv4 } = require('uuid');

class Product {
  constructor(name, description, price, category, imageUrl, stock = 0) {
    this.id = uuidv4();
    this.name = name;
    this.description = description;
    this.price = price;
    this.category = category;
    this.imageUrl = imageUrl;
    this.stock = stock;
    this.createdAt = new Date();
  }
}

// In-memory storage for products
let products = [
  // Sample data
  {
    id: '1',
    name: 'Tesla Model 3',
    description: 'Electric sedan with autopilot features',
    price: 45000,
    category: 'Electric Cars',
    imageUrl: 'https://example.com/tesla-model3.jpg',
    stock: 5,
    createdAt: new Date()
  },
  {
    id: '2',
    name: 'Nissan Leaf',
    description: 'Compact electric vehicle',
    price: 32000,
    category: 'Electric Cars',
    imageUrl: 'https://example.com/nissan-leaf.jpg',
    stock: 8,
    createdAt: new Date()
  },
  {
    id: '3',
    name: 'BMW i3',
    description: 'Premium electric car',
    price: 50000,
    category: 'Electric Cars',
    imageUrl: 'https://example.com/bmw-i3.jpg',
    stock: 3,
    createdAt: new Date()
  }
];

const productModel = {
  // Get all products
  getAllProducts: () => products,
  
  // Get product by ID
  getProductById: (id) => products.find(product => product.id === id),
  
  // Get products by category
  getProductsByCategory: (category) => products.filter(product => product.category === category),
  
  // Create new product
  createProduct: (name, description, price, category, imageUrl, stock = 0) => {
    const newProduct = new Product(name, description, price, category, imageUrl, stock);
    products.push(newProduct);
    return newProduct;
  },
  
  // Update product
  updateProduct: (id, updates) => {
    const productIndex = products.findIndex(product => product.id === id);
    if (productIndex !== -1) {
      products[productIndex] = { ...products[productIndex], ...updates };
      return products[productIndex];
    }
    return null;
  },
  
  // Delete product
  deleteProduct: (id) => {
    const productIndex = products.findIndex(product => product.id === id);
    if (productIndex !== -1) {
      return products.splice(productIndex, 1)[0];
    }
    return null;
  },
  
  // Update stock
  updateStock: (id, quantity) => {
    const product = products.find(product => product.id === id);
    if (product) {
      product.stock = quantity;
      return product;
    }
    return null;
  }
};

module.exports = productModel; 