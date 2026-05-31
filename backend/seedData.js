require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./config/database');

async function seedData() {
  try {
    console.log('Starting data seeding...');

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const adminResult = await pool.query(
      `INSERT INTO users (email, password, full_name, phone, address, is_admin) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       ON CONFLICT (email) DO NOTHING RETURNING id`,
      ['admin@shophub.com', hashedPassword, 'Admin User', '555-0100', '123 Admin St', true]
    );

    if (adminResult.rows.length > 0) {
      console.log('✓ Admin user created (email: admin@shophub.com, password: admin123)');
    } else {
      console.log('✓ Admin user already exists');
    }

    // Create sample user
    const userPassword = await bcrypt.hash('user123', 10);
    const userResult = await pool.query(
      `INSERT INTO users (email, password, full_name, phone, address) 
       VALUES ($1, $2, $3, $4, $5) 
       ON CONFLICT (email) DO NOTHING RETURNING id`,
      ['user@example.com', userPassword, 'John Doe', '555-0101', '456 User Ave']
    );

    if (userResult.rows.length > 0) {
      console.log('✓ Sample user created (email: user@example.com, password: user123)');
    } else {
      console.log('✓ Sample user already exists');
    }

    // Create categories
    const categories = [
      { name: 'Electronics', description: 'Electronic devices and gadgets' },
      { name: 'Clothing', description: 'Fashion and apparel' },
      { name: 'Books', description: 'Books and literature' },
      { name: 'Home & Garden', description: 'Home improvement and garden supplies' },
      { name: 'Sports', description: 'Sports equipment and accessories' }
    ];

    for (const cat of categories) {
      await pool.query(
        'INSERT INTO categories (name, description) VALUES ($1, $2) ON CONFLICT (name) DO NOTHING',
        [cat.name, cat.description]
      );
    }
    console.log('✓ Categories created');

    // Get category IDs
    const catResult = await pool.query('SELECT id, name FROM categories');
    const catMap = {};
    catResult.rows.forEach(cat => {
      catMap[cat.name] = cat.id;
    });

    // Create sample products
    const products = [
      {
        name: 'Wireless Headphones',
        description: 'High-quality wireless headphones with noise cancellation',
        price: 99.99,
        category: 'Electronics',
        stock: 50,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'
      },
      {
        name: 'Smart Watch',
        description: 'Feature-rich smartwatch with fitness tracking',
        price: 199.99,
        category: 'Electronics',
        stock: 30,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'
      },
      {
        name: 'Laptop Backpack',
        description: 'Durable backpack with laptop compartment',
        price: 49.99,
        category: 'Electronics',
        stock: 100,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500'
      },
      {
        name: 'Cotton T-Shirt',
        description: 'Comfortable 100% cotton t-shirt',
        price: 19.99,
        category: 'Clothing',
        stock: 200,
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'
      },
      {
        name: 'Denim Jeans',
        description: 'Classic fit denim jeans',
        price: 59.99,
        category: 'Clothing',
        stock: 150,
        image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500'
      },
      {
        name: 'Running Shoes',
        description: 'Lightweight running shoes with cushioned sole',
        price: 89.99,
        category: 'Sports',
        stock: 75,
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'
      },
      {
        name: 'Yoga Mat',
        description: 'Non-slip yoga mat with carrying strap',
        price: 29.99,
        category: 'Sports',
        stock: 120,
        image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=500'
      },
      {
        name: 'Programming Book',
        description: 'Learn modern web development',
        price: 39.99,
        category: 'Books',
        stock: 60,
        image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=500'
      },
      {
        name: 'Coffee Maker',
        description: 'Automatic drip coffee maker',
        price: 79.99,
        category: 'Home & Garden',
        stock: 40,
        image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=500'
      },
      {
        name: 'Indoor Plant',
        description: 'Low-maintenance indoor plant',
        price: 24.99,
        category: 'Home & Garden',
        stock: 80,
        image: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=500'
      }
    ];

    for (const product of products) {
      await pool.query(
        `INSERT INTO products (name, description, price, category_id, image_url, stock_quantity) 
         VALUES ($1, $2, $3, $4, $5, $6) 
         ON CONFLICT DO NOTHING`,
        [
          product.name,
          product.description,
          product.price,
          catMap[product.category],
          product.image,
          product.stock
        ]
      );
    }
    console.log('✓ Sample products created');

    console.log('\n✅ Data seeding completed successfully!');
    console.log('\nLogin credentials:');
    console.log('Admin: admin@shophub.com / admin123');
    console.log('User: user@example.com / user123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seedData();
