# WattWheels - E-commerce Platform

WattWheels is an e-commerce web application developed collaboratively by a team of four as part of the EECS 4413 university course.

This repository is a portfolio copy of our original group project, showcasing our collaborative development, technical implementation, and software engineering skills.

All original contributions and commit history have been preserved. Credit for the project belongs to all team members.

## Technology Stack

- Frontend: JavaScript, HTML, CSS
- Backend: Node.js
- Authentication: JWT
- API: RESTful API
- Architecture: MVC (Model-View-Controller)
- Testing: Postman
- Version Control: Git & GitHub

## Team & Contributions

WattWheels was developed collaboratively by a team of four students as part of EECS 4413.

### My Contributions

- Implemented authentication and user management functionality.
- Contributed to backend development and project integration.
- Collaborated with team members to integrate individual modules into the application.
- Participated in project deliverables and collaborative development using Git and GitHub.

### Project Contributors

- [oshiya0404](https://github.com/oshiya0404)
- [atmiya0](https://github.com/atmiya0)
- [PratyushJajodia](https://github.com/PratyushJajodia)
- [dhruvkapa](https://github.com/dhruvkapa)

The original commit history has been preserved to reflect each team member's contributions.

## Quick Setup

### Prerequisites
- Node.js (version 18+)
- npm

### Installation
1. Clone the repo:
```bash
git clone https://github.com/oshiya0404/WattWheels.git
cd WattWheels
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
node app.js
```

The app will run on `http://localhost:3000`

## What's Included

### Frontend
- Landing page at `http://localhost:3000`
- Product catalog, cart, checkout, user auth pages
- Admin dashboard for reports

### API Endpoints
The API is available at `http://localhost:3000/api/`

Main endpoints:
- `/api/health` - Check if server is running
- `/api/users` - User registration, login, profile
- `/api/products` - Product catalog, search, details
- `/api/cart` - Shopping cart operations
- `/api/orders` - Order management
- `/api/reviews` - Product reviews

## Testing the API

### Method 1: Postman (Recommended)
This project includes a Postman collection with 20 test cases covering all the major functionality.

1. Open Postman
2. Import the collection: `tests/wattwheels.postman_collection.json`
3. The collection has tests for:
   - Health check
   - User registration/login
   - Product operations
   - Cart management
   - Order processing
   - Review system

### Method 2: Manual Testing
You can also test manually using curl or any HTTP client:

```bash
# Health check
curl http://localhost:3000/api/health

# Register a user
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## Project Structure

```
wattwheels/
├── app.js                 # Main server file
├── package.json           # Dependencies
├── controllers/           # Business logic
├── models/               # Data models
├── routes/               # API routes
├── middleware/           # Auth middleware
├── public/               # Frontend files
└── tests/                # Postman collection
```

## Features Implemented

- [x] User authentication (register/login)
- [x] Product catalog with search
- [x] Shopping cart functionality
- [x] Order processing
- [x] Product reviews
- [x] Admin dashboard
- [x] JWT authentication
- [x] CORS support

## Technical Notes

- The app uses in-memory storage for now (no database setup required)
- All API endpoints are documented in the Postman collection
- Frontend is fully functional and connects to the API
- JWT tokens are used for authentication
- The app follows MVC architecture (check `MVC_ARCHITECTURE.md` for details)

## Running in Development

```bash
node app.js
```

## Common Issues

If you get a port error, change the port in `app.js` or set the PORT environment variable:
```bash
PORT=3001 node app.js
```

## Contact

If you have any questions, feel free to reach out! 
