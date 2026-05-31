const pool = require('./database');

const addGuestOrderFields = async () => {
  try {
    // Add columns for guest orders if they don't exist
    await pool.query(`
      ALTER TABLE orders 
      ADD COLUMN IF NOT EXISTS customer_name VARCHAR(255),
      ADD COLUMN IF NOT EXISTS customer_email VARCHAR(255),
      ADD COLUMN IF NOT EXISTS customer_phone VARCHAR(50);
    `);

    // Make user_id nullable for guest orders
    await pool.query(`
      ALTER TABLE orders 
      ALTER COLUMN user_id DROP NOT NULL;
    `);

    console.log('Guest order fields added successfully');
  } catch (error) {
    console.error('Error adding guest order fields:', error);
    throw error;
  }
};

// Run the migration
addGuestOrderFields()
  .then(() => {
    console.log('Migration completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });
