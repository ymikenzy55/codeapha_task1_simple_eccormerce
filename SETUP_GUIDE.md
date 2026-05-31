# ShopHub Setup Guide

Follow these steps to set up and run the ShopHub e-commerce platform.

## Step 1: Install PostgreSQL

### Windows
1. Download PostgreSQL from https://www.postgresql.org/download/windows/
2. Run the installer and follow the setup wizard
3. Remember the password you set for the postgres user
4. Default port is 5432

### Verify Installation
Open Command Prompt and run:
```bash
psql --version
```

## Step 2: Create Database

1. Open pgAdmin (installed with PostgreSQL) or use command line
2. Connect to PostgreSQL server

### Using Command Line:
```bash
psql -U postgres
```

3. Create the database:
```sql
CREATE DATABASE ecommerce_db;
```

4. Exit psql:
```sql
\q
```

## Step 3: Configure Backend

1. Navigate to the backend folder:
```bash
cd backend
```

2. Copy the environment file:
```bash
copy .env.example .env
```

3. Open `.env` file and update with your PostgreSQL credentials:
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=your_random_secret_key_min_32_characters_long
NODE_ENV=development
```

**Important:** Change `your_postgres_password` to your actual PostgreSQL password!

## Step 4: Install Dependencies

The dependencies are already installed, but if you need to reinstall:
```bash
npm install
```

## Step 5: Seed Sample Data (Optional but Recommended)

This will create:
- Admin user (admin@shophub.com / admin123)
- Sample user (user@example.com / user123)
- Product categories
- 10 sample products

Run:
```bash
node seedData.js
```

## Step 6: Start the Server

### Development Mode (with auto-restart):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

You should see:
```
Database connected successfully
All tables created successfully
Server running on port 5000
Frontend: http://localhost:5000
API: http://localhost:5000/api
```

## Step 7: Access the Application

Open your web browser and go to:
```
http://localhost:5000
```

## Default Login Credentials

### Admin Account
- Email: admin@shophub.com
- Password: admin123

### Regular User Account
- Email: user@example.com
- Password: user123

## Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running
- Check your .env file credentials
- Ensure the database exists: `CREATE DATABASE ecommerce_db;`

### Port Already in Use
- Change the PORT in .env file to another port (e.g., 5001)
- Or stop the process using port 5000

### Module Not Found Error
- Run `npm install` in the backend directory

### Cannot Access Admin Panel
- Make sure you're logged in with an admin account
- Or manually set a user as admin in the database:
```sql
UPDATE users SET is_admin = true WHERE email = 'your_email@example.com';
```

## Project Structure

```
ShopHub/
├── backend/              # Backend server
│   ├── config/          # Database configuration
│   ├── middleware/      # Authentication middleware
│   ├── routes/          # API routes
│   ├── .env             # Environment variables (create this)
│   ├── .env.example     # Environment template
│   ├── package.json     # Dependencies
│   ├── seedData.js      # Sample data seeder
│   └── server.js        # Main server file
├── frontend/            # Frontend files
│   ├── css/            # Stylesheets
│   ├── js/             # JavaScript files
│   └── *.html          # HTML pages
└── README.md           # Project documentation
```

## Next Steps

1. Explore the website as a customer
2. Login as admin to manage products, orders, and users
3. Customize the design in `frontend/css/style.css`
4. Add more features as needed

## Support

For issues or questions, check the README.md file for API documentation and feature details.
