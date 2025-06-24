# Backend Integration Notes

Hey team! Here's what you need to know to connect the backend to our frontend.

## API Endpoints We're Using

All forms submit to these endpoints:

- `POST /api/users/register` - Sign up new users
- `POST /api/users/login` - User login  
- `POST /api/cart/add` - Add stuff to cart
- `POST /api/cart/remove` - Remove from cart
- `POST /api/orders` - Checkout/place order
- `POST /api/reviews` - Submit reviews
- `POST /api/chatbot` - Chatbot messages

## Form Field Names

**Register:**
- firstName, lastName, email, password

**Login:**
- email, password

**Cart:**
- productID, quantity, color (optional)

**Checkout:**
- fullName, address, cardNumber, cvv, expiry

**Reviews:**
- productID, rating (1-5), comment

**Chatbot:**
- message

## What to Replace with Dynamic Data

**Products page:** Replace the static product list with real data from database

**Cart page:** Replace fake cart items with actual user cart

**Admin page:** Replace dummy stats with real numbers

**Product detail:** Make it show real product info based on ID

## CSS Classes to Use

- `.product-item` for each product
- `.cart-item` for cart items  
- `.form-container` for all forms
- `.stats-grid` for admin dashboard numbers

## Quick Setup Tips

1. Connect all the `/api/` routes to your backend
2. Replace static HTML with your template engine (EJS, Handlebars, etc.)
3. Add user login checking
4. Connect to database
5. Add success/error messages after form submissions

## Adding User Info

You can add user info to the top navigation bar like:
```html
<div class="user-info">
  Welcome, {{user.name}}! 
  <a href="/logout">Logout</a>
</div>
```

## Error Messages

Add these after forms for feedback:
```html
{{#if error}}
<div class="alert">❌ {{error}}</div>
{{/if}}

{{#if success}}  
<div class="alert">✅ {{success}}</div>
{{/if}}
```

That's it! The frontend is ready - just hook up your backend routes and replace the static stuff with real data. 