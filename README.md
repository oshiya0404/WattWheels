# WattWheels: E-Commerce Platform for Electric Vehicles

WattWheels is a full-stack e-commerce web app for browsing and buying electric vehicles. It was built by a team of four for **EECS 4413 (Building E-Commerce Systems)** at York University.

This repository is a portfolio copy of our original group project. The original commit history is preserved, and credit for the project belongs to all team members.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, React Router, Webpack, Babel, CSS |
| Backend | Node.js, Express (MVC: routes → controllers → DAOs) |
| Database | SQLite (`sqlite3`), with foreign keys enabled |
| Auth | JWT (`jsonwebtoken`, 24-hour tokens), bcrypt password hashing (`bcryptjs`), role-based middleware |
| Testing | Postman collection in `tests/` |
| Deployment | Render (`render.yaml`, persistent disk for the SQLite file) |

## Features

- **Shopping:** product catalog with search and category filters, product detail pages, cart, checkout and order history
- **Reviews:** ratings and reviews per product, with review stats
- **Tools:** compare vehicles side by side, a loan calculator and a hot-deals page
- **Accounts:** register, log in, and view or edit a profile
- **Admin dashboard:** manage products and stock, see low-stock items, view all orders, update order status and see order stats
- **Help chatbot:** a rule-based assistant that answers common questions (pricing, delivery, specific models) by matching keywords

## My contributions

I owned **authentication and user management**:

- Registration, login and profile endpoints, with input validation (required fields, email format, minimum password length)
- Passwords hashed with bcrypt and never returned in any API response
- JWTs that carry the user's ID, email and role and expire after 24 hours
- Express middleware: `authenticateToken` for protected routes and `requireAdmin` for admin-only routes (products, stock, orders and user management)
- React login, register and profile pages, backed by a shared `AuthContext`
- Integrating auth with the team's cart, order and review services, and merging team branches

## Project structure

```
backend/
  app.js            Express server: JSON, CORS, API routes, serves the built frontend
  routes/           URL → controller mapping (users, products, cart, orders, reviews, chatbot)
  controllers/      Request handling and business logic
  models/           DAOs that read and write SQLite
  middleware/       auth.js: JWT verification and role checks
  db/sqlConfig.js   Opens SQLite, creates tables, seeds an admin account and sample products
frontend/
  src/pages/        Home, Products, ProductDetail, Cart, Checkout, Profile, AdminDashboard, ...
  src/context/      AuthContext and CartContext
  src/components/   Header, ReviewCard, FloatingChatbot, OrderConfirmation
tests/              Postman collection
```

## API

All endpoints are under `/api`. Routes marked 🔒 need a JWT (`Authorization: Bearer <token>`); 👑 means admin only.

| Area | Endpoints |
|---|---|
| Health | `GET /health` |
| Users | `POST /users/register`, `POST /users/login`, `GET/PUT /users/profile` 🔒, `GET /users` 👑, `DELETE /users/:id` 👑 |
| Products | `GET /products`, `/products/search`, `/products/category/:category`, `/products/:id`; `POST/PUT/DELETE /products...` 👑; `GET /products/low-stock` 👑 |
| Cart 🔒 | `GET /cart`, `GET /cart/details`, `POST /cart/add`, `PUT /cart/update`, `DELETE /cart/remove/:productId`, `DELETE /cart/clear` |
| Orders 🔒 | `POST /orders`, `GET /orders/my-orders`, `GET /orders/:id`, `PUT /orders/:id/cancel`; admin: `GET /orders`, `PUT /orders/:id/status`, `/orders/admin/stats`, `/orders/admin/recent`, `/orders/admin/status/:status` |
| Reviews | `GET /reviews`, `/reviews/recent`, `/reviews/product/:productId`, `/reviews/product/:productId/stats`; `POST/PUT/DELETE /reviews...` 🔒 |
| Chatbot | `POST /chatbot` |

## Run it locally

Requires Node.js 18+.

```bash
git clone https://github.com/oshiya0404/WattWheels.git
cd WattWheels
npm install
cp env.example .env        # then set JWT_SECRET to a long random string
npm start                  # runs the API and the React dev server together
```

- React app: http://localhost:3001 (requests to `/api` are proxied to the backend)
- API: http://localhost:3000/api (health check at `/api/health`)

On first run the app creates the SQLite database, its tables and some sample products automatically.

To run it the way production does:

```bash
npm run build              # bundles the React app into dist/
npm run start:prod         # Express serves the API and the built frontend
```

## Testing

Import `tests/wattwheels.postman_collection.json` into Postman. It covers the health check, registration and login, products, cart, orders and reviews.

## Contributors

[oshiya0404](https://github.com/oshiya0404) · [atmiya0](https://github.com/atmiya0) · [PratyushJajodia](https://github.com/PratyushJajodia) · [dhruvkapa](https://github.com/dhruvkapa)
