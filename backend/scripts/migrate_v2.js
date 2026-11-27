const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config({ path: __dirname + '/../.env' });

async function runMigration() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'Root@12345',
    database: process.env.DB_NAME || 'mvds_db'
  });

  console.log(`Connected to MySQL (${process.env.DB_NAME || 'mvds_db'}). Starting V2 migration...`);

  try {
    // 1. Get existing columns from `vehicles` table
    const [columns] = await connection.query('SHOW COLUMNS FROM vehicles');
    const existingColumns = columns.map(col => col.Field.toLowerCase());

    const columnsToAdd = [
      { name: 'seller_name', sql: 'ALTER TABLE vehicles ADD COLUMN seller_name VARCHAR(150) NULL AFTER customer_id' },
      { name: 'seller_phone', sql: 'ALTER TABLE vehicles ADD COLUMN seller_phone VARCHAR(20) NULL AFTER seller_name' },
      { name: 'commission_amount', sql: 'ALTER TABLE vehicles ADD COLUMN commission_amount DECIMAL(10,2) DEFAULT 0.00 AFTER selling_price' },
      { name: 'commission_agent_name', sql: 'ALTER TABLE vehicles ADD COLUMN commission_agent_name VARCHAR(100) NULL AFTER commission_amount' },
      { name: 'has_battery', sql: 'ALTER TABLE vehicles ADD COLUMN has_battery TINYINT(1) DEFAULT 1 AFTER commission_agent_name' },
      { name: 'has_insurance', sql: 'ALTER TABLE vehicles ADD COLUMN has_insurance TINYINT(1) DEFAULT 0 AFTER has_battery' },
      { name: 'has_fc', sql: 'ALTER TABLE vehicles ADD COLUMN has_fc TINYINT(1) DEFAULT 0 AFTER has_insurance' },
      { name: 'has_rc', sql: 'ALTER TABLE vehicles ADD COLUMN has_rc TINYINT(1) DEFAULT 0 AFTER has_fc' },
      { name: 'rc_image_base64', sql: 'ALTER TABLE vehicles ADD COLUMN rc_image_base64 LONGTEXT NULL AFTER has_rc' },
      { name: 'images_json', sql: 'ALTER TABLE vehicles ADD COLUMN images_json LONGTEXT NULL AFTER image_base64' }
    ];

    for (const col of columnsToAdd) {
      if (!existingColumns.includes(col.name.toLowerCase())) {
        console.log(`Adding column: ${col.name}...`);
        await connection.query(col.sql);
      } else {
        console.log(`Column ${col.name} already exists. Skipping.`);
      }
    }

    // 2. Ensure Dealer User credentials: +91 78688 82003 / MVDS@123
    const passwordHash = await bcrypt.hash('MVDS@123', 10);
    const targetPhone = '7868882003';

    const [existingUsers] = await connection.query('SELECT * FROM users WHERE phone = ?', [targetPhone]);
    if (existingUsers.length > 0) {
      console.log(`Updating credentials for ${targetPhone}...`);
      await connection.query(
        'UPDATE users SET password = ?, name = ? WHERE phone = ?',
        [passwordHash, 'M.V. Deena (Proprietor)', targetPhone]
      );
    } else {
      console.log(`Inserting dealer user ${targetPhone}...`);
      await connection.query(
        'INSERT INTO users (name, phone, password, role) VALUES (?, ?, ?, ?)',
        ['M.V. Deena (Proprietor)', targetPhone, passwordHash, 'OWNER']
      );
    }

    // Also support backup demo login 1234567890 if present
    const [demoUsers] = await connection.query('SELECT * FROM users WHERE phone = ?', ['1234567890']);
    if (demoUsers.length > 0) {
      await connection.query(
        'UPDATE users SET password = ? WHERE phone = ?',
        [passwordHash, '1234567890']
      );
    }

    console.log('✅ Migration V2 completed successfully!');
  } catch (err) {
    console.error('Migration failed:', err);
    throw err;
  } finally {
    await connection.end();
  }
}

runMigration().catch(err => {
  process.exit(1);
});
