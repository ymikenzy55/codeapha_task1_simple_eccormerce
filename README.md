# ShopHub E-Commerce Platform

A modern, full-stack e-commerce application with a clean design using white, orange, and black colors.

## Features

### Customer Features
- User registration and authentication
- Browse products with search and category filters
- Product detail pages
- Shopping cart management
- Order placement and tracking
- Responsive design

### Admin Features
- Dashboard with statistics
- Product management (CRUD operations)
- Order management and status updates
- User management
- Category management

## Tech Stack

### Frontend
- HTML5
- CSS3 (Custom styling with modern design)
- Vanilla JavaScript (ES6+)

### Backend
- Node.js
- Express.js
- PostgreSQL (Database)
- JWT (Authentication)
- bcryptjs (Password hashing)

## Project Structure

```
├── backend/
│   ├── config/
│   │   ├── database.js       # Database connection
│   │   └── dbInit.js          # Database schema initialization
│   ├── middleware/
│   │   └── auth.js            # Authentication middleware
│   ├── routes/
│   │   ├── admin.js           # Admin routes
│   │   ├── auth.js            # Authentication routes
│   │   ├── cart.js            # Shopping cart routes
│   │   ├── categories.js      # Category routes
│   │   ├── orders.js          # Order routes
│   │   └── products.js        # Product routes
│   ├── .env.example           # Environment variables template
│   ├── package.json
│   └── server.js              # Main server file
├── frontend/
│   ├── css/
│   │   └── style.css          # Main stylesheet
│   ├── js/
│   │   ├── admin.js           # Admin panel logic
│   │   ├── auth.js            # Authentication helper
│   │   ├── cart.js            # Cart functionality
│   │   ├── config.js          # API configuration
│   │   ├── home.js            # Homepage logic
│   │   ├── login.js           # Login/Register logic
│   │   ├── orders.js          # Orders page logic
│   │   ├── product-detail.js  # Product detail logic
│   │   └── products.js        # Products listing logic
│   ├── admin.html             # Admin dashboard
│   ├── cart.html              # Shopping cart page
│   ├── index.html             # Homepage
│   ├── login.html             # Login/Register page
│   ├── orders.html            # User orders page
│   ├── product-detail.html    # Product detail page
│   └── products.html          # Products listing page
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Database Setup

1. Install PostgreSQL and create a database:
```sql
CREATE DATABASE ecommerce_db;
```

2. Create a PostgreSQL user (optional):
```sql
CREATE USER your_db_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE ecommerce_db TO your_db_user;
```

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
copy .env.example .env
```

4. Update the `.env` file with your database credentials:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password
JWT_SECRET=your_secure_random_secret_key_here
NODE_ENV=development
```

5. Start the development server:
```bash
npm run dev
```

The server will automatically create all necessary database tables on first run.

### Frontend Setup

The frontend is served by the Express backend. Once the backend is running, access the application at:

```
http://localhost:5000
```

## Usage

### Creating an Admin User

1. Register a new user through the website
2. Connect to your PostgreSQL database:
```bash
psql -U your_db_user -d ecommerce_db
```

3. Update the user to admin:
```sql
UPDATE users SET is_admin = true WHERE email = 'your_email@example.com';
```

### Adding Sample Data

You can add sample products and categories through the admin panel after logging in as an admin user.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (Admin)
- `DELETE /api/categories/:id` - Delete category (Admin)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove cart item

### Orders
- `GET /api/orders` - Get user's orders
- `GET /api/orders/all` - Get all orders (Admin)
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status (Admin)

### Admin
- `GET /api/admin/stats` - Get dashboard statistics
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/admin` - Toggle admin status

## Security Features

- Password hashing with bcryptjs
- JWT-based authentication
- Environment variables for sensitive data
- SQL injection protection with parameterized queries
- CORS enabled
- Admin-only routes protected with middleware

## Design

The application features a modern, clean design with:
- Primary color: Orange (#FF6B35)
- Secondary color: Black (#1A1A1A)
- Background: White (#FFFFFF)
- Clean typography and spacing
- Responsive layout for mobile and desktop
- Smooth transitions and hover effects

## Development

### Running in Development Mode

```bash
cd backend
npm run dev
```

This uses nodemon to automatically restart the server on file changes.

### Running in Production Mode

```bash
cd backend
npm start
```

## License

ISC

## Author

Built with modern web development best practices.
