# ShopHub Architecture Documentation

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │   HTML     │  │    CSS     │  │ JavaScript │            │
│  │  Pages     │  │  Styling   │  │   Logic    │            │
│  └────────────┘  └────────────┘  └────────────┘            │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ HTTP/HTTPS
                           │ Fetch API
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    EXPRESS SERVER (Node.js)                  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   Middleware Layer                    │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐           │   │
│  │  │   CORS   │  │   JSON   │  │   Auth   │           │   │
│  │  └──────────┘  └──────────┘  └──────────┘           │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                    API Routes                         │   │
│  │  /api/auth     /api/products    /api/cart            │   │
│  │  /api/orders   /api/categories  /api/admin           │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ SQL Queries
                           │ pg (node-postgres)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    PostgreSQL DATABASE                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  users   │  │ products │  │categories│  │  orders  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────┐  ┌──────────┐                                │
│  │order_items│ │cart_items│                                │
│  └──────────┘  └──────────┘                                │
└─────────────────────────────────────────────────────────────┘
```

## Request Flow

### Customer Flow: Viewing Products

```
1. User visits homepage (index.html)
   ↓
2. JavaScript (home.js) loads
   ↓
3. Fetch request to /api/products
   ↓
4. Express routes to products.js
   ↓
5. Query PostgreSQL products table
   ↓
6. Return JSON data
   ↓
7. JavaScript renders product cards
   ↓
8. User sees products on page
```

### Customer Flow: Adding to Cart

```
1. User clicks "Add to Cart"
   ↓
2. JavaScript (product-detail.js) handles click
   ↓
3. Check if user is logged in (token exists)
   ↓
4. POST request to /api/cart with token
   ↓
5. Auth middleware validates JWT token
   ↓
6. Cart route handler processes request
   ↓
7. Check product stock in database
   ↓
8. Insert/update cart_items table
   ↓
9. Return success response
   ↓
10. Update cart count in UI
```

### Customer Flow: Placing Order

```
1. User clicks "Checkout"
   ↓
2. Modal opens for shipping address
   ↓
3. User submits form
   ↓
4. POST request to /api/orders with token
   ↓
5. Auth middleware validates token
   ↓
6. Begin database transaction
   ↓
7. Validate cart items and stock
   ↓
8. Create order record
   ↓
9. Create order_items records
   ↓
10. Update product stock
   ↓
11. Clear user's cart
   ↓
12. Commit transaction
   ↓
13. Return order confirmation
   ↓
14. Redirect to orders page
```

### Admin Flow: Managing Products

```
1. Admin logs in
   ↓
2. JWT token includes isAdmin: true
   ↓
3. Admin link appears in navigation
   ↓
4. Admin visits /admin.html
   ↓
5. JavaScript loads dashboard data
   ↓
6. GET /api/admin/stats (with token)
   ↓
7. Auth + isAdmin middleware check
   ↓
8. Query database for statistics
   ↓
9. Display stats on dashboard
   ↓
10. Admin can CRUD products
```

## File Structure & Responsibilities

### Frontend Files

```
frontend/
├── index.html              → Homepage
├── products.html           → Product listing
├── product-detail.html     → Single product view
├── cart.html               → Shopping cart
├── orders.html             → Order history
├── login.html              → Auth forms
├── admin.html              → Admin dashboard
│
├── css/
│   └── style.css           → All styling
│
└── js/
    ├── config.js           → API URL, helper functions
    ├── auth.js             → Auth state management
    ├── home.js             → Homepage logic
    ├── products.js         → Product listing logic
    ├── product-detail.js   → Product detail logic
    ├── cart.js             → Cart functionality
    ├── orders.js           → Orders display
    ├── login.js            → Login/register forms
    └── admin.js            → Admin panel logic
```

### Backend Files

```
backend/
├── server.js               → Main entry point
│
├── config/
│   ├── database.js         → PostgreSQL connection
│   └── dbInit.js           → Schema creation
│
├── middleware/
│   └── auth.js             → JWT validation
│
└── routes/
    ├── auth.js             → Login/register
    ├── products.js         → Product CRUD
    ├── categories.js       → Category CRUD
    ├── cart.js             → Cart operations
    ├── orders.js           → Order processing
    └── admin.js            → Admin operations
```

## Data Flow Diagrams

### Authentication Flow

```
┌──────────┐
│  User    │
└────┬─────┘
     │ 1. Enter credentials
     ▼
┌──────────────┐
│ Login Form   │
└────┬─────────┘
     │ 2. POST /api/auth/login
     ▼
┌──────────────┐
│ Auth Route   │
└────┬─────────┘
     │ 3. Query users table
     ▼
┌──────────────┐
│  Database    │
└────┬─────────┘
     │ 4. Return user data
     ▼
┌──────────────┐
│ Auth Route   │
└────┬─────────┘
     │ 5. Compare passwords (bcrypt)
     │ 6. Generate JWT token
     ▼
┌──────────────┐
│  Response    │
└────┬─────────┘
     │ 7. Token + user data
     ▼
┌──────────────┐
│ JavaScript   │
└────┬─────────┘
     │ 8. Store in localStorage
     │ 9. Update UI
     ▼
┌──────────────┐
│ Logged In    │
└──────────────┘
```

### Product Management Flow

```
Admin Creates Product:
┌─────────────────────────────────────────┐
│ Admin fills form → POST /api/products   │
│         ↓                                │
│ Auth middleware checks token & isAdmin  │
│         ↓                                │
│ Validate input (express-validator)      │
│         ↓                                │
│ INSERT INTO products table               │
│         ↓                                │
│ Return new product data                  │
│         ↓                                │
│ Refresh product list in UI               │
└─────────────────────────────────────────┘

Customer Views Products:
┌─────────────────────────────────────────┐
│ Page loads → GET /api/products          │
│         ↓                                │
│ No auth required (public endpoint)      │
│         ↓                                │
│ SELECT * FROM products                   │
│         ↓                                │
│ Return array of products                 │
│         ↓                                │
│ Render product cards                     │
└─────────────────────────────────────────┘
```

## Database Relationships

```
┌─────────────┐
│    users    │
└──────┬──────┘
       │ 1:N
       ├──────────────┐
       │              │
       ▼              ▼
┌─────────────┐  ┌─────────────┐
│ cart_items  │  │   orders    │
└──────┬──────┘  └──────┬──────┘
       │                │ 1:N
       │                ▼
       │         ┌─────────────┐
       │         │ order_items │
       │         └──────┬──────┘
       │                │
       │ N:1            │ N:1
       ▼                ▼
┌─────────────────────────┐
│       products          │
└──────┬──────────────────┘
       │ N:1
       ▼
┌─────────────┐
│ categories  │
└─────────────┘
```

## Security Layers

```
┌─────────────────────────────────────────┐
│         Layer 1: Input Validation       │
│  express-validator checks all inputs    │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│      Layer 2: Authentication (JWT)      │
│  Verify token for protected routes      │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│      Layer 3: Authorization Check       │
│  Verify admin status for admin routes   │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│    Layer 4: Parameterized Queries       │
│  Prevent SQL injection attacks          │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│     Layer 5: Password Hashing           │
│  bcrypt with 10 rounds                  │
└─────────────────────────────────────────┘
```

## API Endpoint Map

```
Public Endpoints (No Auth):
├── POST   /api/auth/register
├── POST   /api/auth/login
├── GET    /api/products
├── GET    /api/products/:id
└── GET    /api/categories

Protected Endpoints (Auth Required):
├── GET    /api/cart
├── POST   /api/cart
├── PUT    /api/cart/:id
├── DELETE /api/cart/:id
├── GET    /api/orders
└── POST   /api/orders

Admin Endpoints (Auth + Admin):
├── POST   /api/products
├── PUT    /api/products/:id
├── DELETE /api/products/:id
├── POST   /api/categories
├── DELETE /api/categories/:id
├── GET    /api/orders/all
├── PUT    /api/orders/:id/status
├── GET    /api/admin/stats
├── GET    /api/admin/users
└── PUT    /api/admin/users/:id/admin
```

## Technology Stack Details

### Frontend Stack
```
HTML5
  ├── Semantic markup
  ├── Forms with validation
  └── Accessible structure

CSS3
  ├── Custom properties (variables)
  ├── Flexbox & Grid layouts
  ├── Transitions & animations
  └── Media queries (responsive)

JavaScript (ES6+)
  ├── Fetch API for HTTP
  ├── Async/await patterns
  ├── LocalStorage for tokens
  ├── Event delegation
  └── DOM manipulation
```

### Backend Stack
```
Node.js
  └── Runtime environment

Express.js
  ├── Routing
  ├── Middleware
  ├── Static file serving
  └── JSON parsing

PostgreSQL
  ├── Relational database
  ├── ACID transactions
  ├── Foreign keys
  └── Constraints

NPM Packages
  ├── bcryptjs (password hashing)
  ├── jsonwebtoken (JWT auth)
  ├── pg (PostgreSQL client)
  ├── express-validator (validation)
  ├── cors (cross-origin)
  ├── dotenv (environment vars)
  └── nodemon (dev tool)
```

## Deployment Architecture

```
Development:
┌─────────────────────────────────────┐
│  localhost:5000                     │
│  ├── Frontend (served by Express)  │
│  ├── Backend API                    │
│  └── PostgreSQL (local)             │
└─────────────────────────────────────┘

Production (Recommended):
┌─────────────────────────────────────┐
│  Frontend (Static Hosting)          │
│  ├── Netlify / Vercel / S3          │
│  └── CDN for assets                 │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Backend (Server Hosting)           │
│  ├── Heroku / AWS / DigitalOcean    │
│  └── Node.js + Express              │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Database (Managed Service)         │
│  ├── AWS RDS / Heroku Postgres      │
│  └── Automated backups              │
└─────────────────────────────────────┘
```

## Performance Considerations

### Database Optimization
- Indexes on frequently queried columns (id, email, product_id)
- Connection pooling for efficient database access
- Transactions for data integrity
- Prepared statements to prevent SQL injection

### Frontend Optimization
- Minimal JavaScript files
- CSS in single file
- Lazy loading for images
- LocalStorage for token caching

### Backend Optimization
- Middleware for request processing
- Error handling to prevent crashes
- CORS configuration for security
- Environment-based configuration

---

This architecture provides a solid foundation for a scalable, maintainable e-commerce platform.
