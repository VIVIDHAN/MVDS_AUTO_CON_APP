const pool = require('../config/db');

let tablesReady = false;

async function ensureBillingTables() {
  if (tablesReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      client_name VARCHAR(150) NOT NULL DEFAULT 'Mani Auto Consulting',
      from_date DATE NOT NULL,
      to_date DATE NOT NULL,
      amount_due DECIMAL(10, 2) NOT NULL DEFAULT 1.00,
      usage_breakdown_json TEXT,
      status ENUM('ACTIVE', 'PAST_DUE', 'LOCKED') NOT NULL DEFAULT 'PAST_DUE',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      subscription_id INT NOT NULL,
      amount DECIMAL(10, 2) NOT NULL,
      currency VARCHAR(10) NOT NULL DEFAULT 'INR',
      razorpay_order_id VARCHAR(120) NOT NULL,
      razorpay_payment_id VARCHAR(120) DEFAULT '',
      razorpay_signature VARCHAR(255) DEFAULT '',
      status ENUM('CREATED', 'PAID', 'FAILED') NOT NULL DEFAULT 'CREATED',
      paid_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [rows] = await pool.query('SELECT id FROM subscriptions LIMIT 1');
  if (rows.length === 0) {
    // Seed initial ₹1 test cycle (expired yesterday) so new Play Store build demonstrates lock -> ₹1 pay -> unlock
    await pool.query(
      `INSERT INTO subscriptions (client_name, from_date, to_date, amount_due, usage_breakdown_json, status)
       VALUES ('Mani Auto Consulting', DATE_SUB(CURDATE(), INTERVAL 30 DAY), DATE_SUB(CURDATE(), INTERVAL 1 DAY), 1.00, ?, 'PAST_DUE')`,
      [JSON.stringify({ mode: 'test_activation', note: 'Initial ₹1 live verification test' })]
    );
  }
  tablesReady = true;
}

/**
 * Blocks legacy APK clients (missing `x-mvds-billing-v2: 1`) with HTTP 426 so they update to mvds-latest.apk.
 * New APK/Play Store clients sending `x-mvds-billing-v2: 1` are checked against `subscriptions`.
 */
async function subscriptionGuard(req, res, next) {
  if (req.headers['x-mvds-billing-v2'] !== '1') {
    return res.status(426).json({
      success: false,
      update_required: true,
      message: 'App update required. Please install the latest MVDS APK from https://lytic.co.in/mvds-latest.apk to continue.'
    });
  }

  try {
    await ensureBillingTables();
    const [rows] = await pool.query(
      `SELECT id, client_name, DATE_FORMAT(from_date, '%Y-%m-%d') AS from_date,
              DATE_FORMAT(to_date, '%Y-%m-%d') AS to_date,
              amount_due, usage_breakdown_json, status,
              (CURDATE() BETWEEN from_date AND to_date AND status = 'ACTIVE') AS is_valid
       FROM subscriptions ORDER BY id ASC LIMIT 1`
    );

    const sub = rows[0];
    if (!sub || !sub.is_valid) {
      return res.status(402).json({
        success: false,
        locked: true,
        message: 'Pay your server maintenance amount to continue using MVDS.',
        subscription: sub || null
      });
    }
    return next();
  } catch (err) {
    console.error('subscriptionGuard error:', err);
    return next();
  }
}

module.exports = { ensureBillingTables, subscriptionGuard };
