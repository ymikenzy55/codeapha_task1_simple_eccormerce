# ShopHub - Login Credentials

## Admin Account
- **Email**: `admin@shophub.com`
- **Password**: `admin123`
- **Access**: Full admin dashboard with all privileges
  - Manage products
  - Manage orders (including guest orders)
  - Manage users
  - Manage categories
  - View statistics

## Sample User Account
- **Email**: `user@example.com`
- **Password**: `user123`
- **Access**: Regular user account
  - Browse products
  - Add to cart
  - Place orders
  - View order history

## Guest Checkout
- **No login required** for browsing and adding to cart
- At checkout, guests can:
  - Login to existing account
  - Continue as guest (provide name, email, phone, address)
  - Guest orders visible in admin panel

## Password Requirements for New Registrations
To register a new account, passwords must meet **at least 3 of the following 5 requirements**:
1. ✓ At least 6 characters
2. ✓ One uppercase letter (A-Z)
3. ✓ One lowercase letter (a-z)
4. ✓ One number (0-9)
5. ✓ One special character (!@#$%^&*)

**Password Strength Levels:**
- **Weak** (1-2 requirements): ❌ Registration blocked
- **Fair** (2 requirements): ❌ Registration blocked
- **Good** (3 requirements): ✅ Allowed
- **Strong** (4 requirements): ✅ Allowed
- **Very Strong** (5 requirements): ✅ Allowed

## Quick Start
1. Start the backend server: `cd backend && npm start`
2. Open `frontend/index.html` in your browser
3. Login with admin or user credentials above
4. Or browse as guest and checkout without login!

## Notes
- Admin panel accessible at: `admin.html` (requires admin login)
- All passwords are securely hashed with bcrypt
- Guest carts stored in localStorage
- Logged-in user carts stored in database
