# Troubleshooting Guide

Common issues and their solutions for ShopHub E-Commerce Platform.

## Database Issues

### Error: "password authentication failed for user"
**Problem:** PostgreSQL credentials are incorrect

**Solution:**
1. Open `backend/.env` file
2. Update `DB_PASSWORD` with your actual PostgreSQL password
3. Restart the server

### Error: "database ecommerce_db does not exist"
**Problem:** Database hasn't been created

**Solution:**
```bash
psql -U postgres
CREATE DATABASE ecommerce_db;
\q
```

### Error: "connect ECONNREFUSED 127.0.0.1:5432"
**Problem:** PostgreSQL service is not running

**Solution:**
- **Windows:** Open Services, find PostgreSQL, and start it
- Or restart your computer

### Error: "relation users does not exist"
**Problem:** Tables haven't been created

**Solution:**
The tables are created automatically when you start the server. Just restart:
```bash
npm run dev
```

## Server Issues

### Error: "Port 5000 is already in use"
**Problem:** Another application is using port 5000

**Solution 1:** Stop the other application
**Solution 2:** Change the port in `backend/.env`:
```
PORT=5001
```

### Error: "Cannot find module 'express'"
**Problem:** Dependencies not installed

**Solution:**
```bash
cd backend
npm install
```

### Error: "JWT_SECRET is not defined"
**Problem:** Environment variables not loaded

**Solution:**
1. Make sure `.env` file exists in backend folder
2. Check that it contains `JWT_SECRET=your_secret_key`
3. Restart the server

## Frontend Issues

### Page shows "Cannot GET /"
**Problem:** Server is not running

**Solution:**
```bash
cd backend
npm run dev
```

### Login doesn't work
**Problem:** Token or API connection issue

**Solution:**
1. Check browser console for errors (F12)
2. Verify server is running
3. Check `frontend/js/config.js` has correct API_URL
4. Clear browser cache and cookies

### Cart count doesn't update
**Problem:** Not logged in or API error

**Solution:**
1. Make sure you're logged in
2. Check browser console for errors
3. Refresh the page

### Images not showing
**Problem:** Image URLs are invalid or blocked

**Solution:**
The sample data uses Unsplash images. If they don't load:
1. Check your internet connection
2. Try different image URLs
3. Use local images instead

## Admin Panel Issues

### Cannot access admin panel
**Problem:** User is not an admin

**Solution:**
1. Login to PostgreSQL:
```bash
psql -U postgres -d ecommerce_db
```

2. Make your user an admin:
```sql
UPDATE users SET is_admin = true WHERE email = 'your_email@example.com';
```

3. Logout and login again

### Admin features not showing
**Problem:** Not logged in as admin

**Solution:**
1. Logout
2. Login with admin credentials (admin@shophub.com / admin123)
3. Or run the seed script: `node seedData.js`

## Authentication Issues

### "Invalid or expired token" error
**Problem:** JWT token has expired or is invalid

**Solution:**
1. Logout
2. Clear browser localStorage (F12 → Application → Local Storage → Clear)
3. Login again

### Cannot register new user
**Problem:** Email already exists or validation error

**Solution:**
1. Use a different email address
2. Make sure password is at least 6 characters
3. Fill all required fields

## Order Issues

### Cannot place order
**Problem:** Cart is empty or address missing

**Solution:**
1. Add items to cart first
2. Make sure to enter shipping address
3. Check that products are in stock

### Order not showing in history
**Problem:** Database transaction failed

**Solution:**
1. Check browser console for errors
2. Verify you're logged in
3. Try placing the order again

## Development Issues

### Nodemon not working
**Problem:** Nodemon not installed

**Solution:**
```bash
cd backend
npm install nodemon --save-dev
```

### Changes not reflecting
**Problem:** Browser cache or server not restarting

**Solution:**
1. Hard refresh browser (Ctrl + Shift + R)
2. Clear browser cache
3. Restart the server
4. Check if nodemon is running (should see "restarting" messages)

## Data Issues

### No products showing
**Problem:** Database is empty

**Solution:**
Run the seed script:
```bash
cd backend
node seedData.js
```

### Sample data not loading
**Problem:** Seed script error

**Solution:**
1. Check that database exists
2. Check that server can connect to database
3. Run seed script again
4. Check console for specific error messages

## Performance Issues

### Slow page loading
**Problem:** Large images or slow database queries

**Solution:**
1. Optimize images (use smaller sizes)
2. Check database indexes
3. Use pagination for large product lists

### Server crashes
**Problem:** Unhandled errors or memory issues

**Solution:**
1. Check server logs for error messages
2. Restart the server
3. Check database connection
4. Verify all environment variables are set

## Browser Compatibility

### Features not working in browser
**Problem:** Old browser version

**Solution:**
Use a modern browser:
- Chrome 90+
- Firefox 88+
- Edge 90+
- Safari 14+

## Common Error Messages

### "Access token required"
**Meaning:** You need to login
**Solution:** Go to login page and authenticate

### "Admin access required"
**Meaning:** This feature is admin-only
**Solution:** Login with admin account

### "Insufficient stock"
**Meaning:** Not enough items in inventory
**Solution:** Reduce quantity or choose different product

### "Cart is empty"
**Meaning:** No items in cart
**Solution:** Add products to cart before checkout

### "Product not found"
**Meaning:** Product doesn't exist or was deleted
**Solution:** Go back to products page

## Still Having Issues?

1. **Check the logs:**
   - Server logs in terminal
   - Browser console (F12)

2. **Verify setup:**
   - PostgreSQL is running
   - Database exists
   - .env file is configured
   - Dependencies are installed

3. **Start fresh:**
   ```bash
   # Stop server
   # Drop and recreate database
   psql -U postgres
   DROP DATABASE ecommerce_db;
   CREATE DATABASE ecommerce_db;
   \q
   
   # Restart server
   cd backend
   npm run dev
   
   # Seed data
   node seedData.js
   ```

4. **Check documentation:**
   - README.md for features
   - SETUP_GUIDE.md for installation
   - PROJECT_SUMMARY.md for architecture

## Getting Help

If you're still stuck:
1. Check the error message carefully
2. Search for the specific error online
3. Review the code in the relevant file
4. Check PostgreSQL and Node.js documentation

## Prevention Tips

✓ Always use the .env file for configuration
✓ Keep PostgreSQL running
✓ Don't modify database schema manually
✓ Use the seed script for sample data
✓ Clear browser cache when testing changes
✓ Check server logs regularly
✓ Keep dependencies updated
✓ Backup your database regularly
