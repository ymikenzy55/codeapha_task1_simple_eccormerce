require('dotenv').config();
const pool = require('./config/database');

const migrateGuestOrders = async () => {
  const client = await pool.connect();
  
  try {
    console.log('Starting migration...');
    
    // Check if columns already exist
    const checkColumns = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'orders' 
      AND column_name IN ('customer_name', 'customer_email', 'customer_phone');
    `);
    
    if (checkColumns.rows.length === 3) {
      console.log('Guest order columns already exist. No migration needed.');
      return;
    }
    
    // Add columns for guest orders
    console.log('Adding customer_name column...');
    await client.query(`
      ALTER TABLE orders 
      ADD COLUMN IF NOT EXISTS customer_name VARCHAR(255);
    `);
    
    console.log('Adding customer_email column...');
    await client.query(`
      ALTER TABLE orders 
      ADD COLUMN IF NOT EXISTS customer_email VARCHAR(255);
    `);
    
    console.log('Adding customer_phone column...');
    await client.query(`
      ALTER TABLE orders 
      ADD COLUMN IF NOT EXISTS customer_phone VARCHAR(50);
    `);

    console.log('Guest order fields added successfully!');
  } catch (error) {
    console.error('Error during migration:', error);
    throw error;
  } finally {
    client.release();
  }
};

// Run the migration
migrateGuestOrders()
  .then(() => {
    console.log('Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });
