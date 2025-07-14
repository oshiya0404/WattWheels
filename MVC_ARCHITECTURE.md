# WattWheels MVC Architecture (Simplified)

## Overview

This is a simple e-commerce system following the MVC (Model-View-Controller) pattern for a course project. The architecture is kept straightforward and concise.

## Directory Structure

```
wattwheels/
├── models/              # Data layer
│   ├── userModel.js
│   ├── productModel.js
│   ├── cartModel.js
│   ├── orderModel.js
│   └── reviewModel.js
├── controllers/         # Business logic layer
│   ├── userController.js
│   ├── productController.js
│   ├── cartController.js
│   ├── orderController.js
│   └── reviewController.js
├── routes/             # API endpoints
│   ├── users.js
│   ├── products.js
│   ├── cart.js
│   ├── orders.js
│   └── reviews.js
├── middleware/         # Authentication
│   └── auth.js
├── public/            # Frontend (HTML/CSS)
└── app.js            # Main server file
```

## MVC Components

### **Models** (Data Layer)
- Handle data storage and retrieval
- Use in-memory arrays for simplicity
- Define data structure with classes
- Basic CRUD operations

**Example:**
```javascript
// userModel.js
const users = [];

const userModel = {
  getAllUsers: () => users,
  getUserById: (id) => users.find(user => user.id === id),
  createUser: (name, email, password) => {
    const user = new User(name, email, password);
    users.push(user);
    return user;
  }
};
```

### **Controllers** (Business Logic)
- Handle HTTP requests and responses
- Keep logic simple and direct
- Basic input validation
- Short error messages

**Example:**
```javascript
// userController.js
const userController = {
  register: async (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      // ... rest of logic
      res.status(201).json({ message: 'User registered', user, token });
    } catch (error) {
      res.status(500).json({ error: 'Registration failed' });
    }
  }
};
```

### **Views** (Presentation Layer)
- Simple JSON responses for API
- Basic HTML pages in `/public`
- Consistent response format:
```javascript
{
  "message": "Success message",
  "data": {},
  "error": "Error message" // if error
}
```

## Key Features

### Authentication
- JWT tokens for user sessions
- Simple password hashing with bcrypt
- Role-based access (customer/admin)

### E-commerce Functions
- User registration and login
- Product catalog with CRUD operations
- Shopping cart management
- Order processing
- Product reviews and ratings

### API Endpoints

**Users:**
- `POST /api/users/register` - Register user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get profile
- `PUT /api/users/profile` - Update profile

**Products:**
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)

**Cart:**
- `GET /api/cart` - Get user cart
- `POST /api/cart/add` - Add to cart
- `PUT /api/cart/update` - Update cart item
- `DELETE /api/cart/remove/:productId` - Remove item

**Orders:**
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get user orders
- `GET /api/orders/:id` - Get order details

**Reviews:**
- `GET /api/reviews/product/:productId` - Get product reviews
- `POST /api/reviews` - Create review
- `PUT /api/reviews/:id` - Update review

## Simple Code Style

### Guidelines
- Keep functions short and focused
- Use concise variable names
- Inline simple validations
- Basic error handling
- Minimal comments

### Example Pattern
```javascript
const controller = {
  method: (req, res) => {
    try {
      // Simple validation
      if (!req.body.field) return res.status(400).json({ error: 'Field required' });
      
      // Business logic
      const result = model.operation(req.body);
      if (!result) return res.status(404).json({ error: 'Not found' });
      
      // Response
      res.json({ message: 'Success', data: result });
    } catch (error) {
      res.status(500).json({ error: 'Operation failed' });
    }
  }
};
```

## Benefits for Course Project

1. **Simple to understand** - Clear separation of concerns
2. **Easy to test** - Each layer can be tested independently
3. **Quick to implement** - Minimal boilerplate code
4. **Maintainable** - Organized structure
5. **Scalable** - Can easily add new features

This architecture provides a solid foundation for learning web development concepts while keeping the implementation straightforward for academic purposes. 