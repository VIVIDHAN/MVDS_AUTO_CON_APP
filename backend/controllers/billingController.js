const crypto = require('crypto');
const pool = require('../config/db');
const { ensureBillingTables } = require('../middleware/subscriptionGuard');

/**
 * 100% Pure Usage-Based Monthly Server Bill Calculator (No fixed base fee)
 * - Active Vehicles: ₹15 / vehicle
 * - Photo & RC Storage: ₹3 / MB
 * - Service Records: ₹5 / record
 */
async function calculateMonthlyUsageBill() {
  const [[vRow]] = await pool.query(
    'SELECT COUNT(*) AS vehicle_count, COALESCE(SUM(OCTET_LENGTH(images_json)), 0) AS img_bytes FROM vehicles'
  );
  let serviceCount = 0;
  try {
    const [[sRow]] = await pool.query('SELECT COUNT(*) AS cnt FROM services');
    serviceCount = Number(sRow?.cnt || 0);
  } catch {
    serviceCount = 0;
  }

  const vehicles = Number(vRow?.vehicle_count || 0);
  const storageMb = Math.max(1, Math.ceil(Number(vRow?.img_bytes || 0) / (1024 * 1024)));

  const vehicleCharge = vehicles * 15;
  const storageCharge = storageMb * 3;
  const serviceCharge = serviceCount * 5;
  const totalAmount = Math.max(1, vehicleCharge + storageCharge + serviceCharge);

  return {
    totalAmount,
    breakdown: {
      vehicles,
      vehicleCharge,
      storageMb,
      storageCharge,
      serviceCount,
      serviceCharge
    }
  };
}

exports.getBillingStatus = async (req, res) => {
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
    const usage = await calculateMonthlyUsageBill();
    const [recentPayments] = await pool.query(
      'SELECT id, amount, status, razorpay_payment_id, paid_at, created_at FROM payments ORDER BY id DESC LIMIT 5'
    );

    res.json({
      success: true,
      locked: !(sub && sub.is_valid),
      subscription: sub,
      next_usage_estimate: usage,
      recent_payments: recentPayments
    });
  } catch (err) {
    console.error('getBillingStatus error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.recalculateUsageBill = async (req, res) => {
  try {
    await ensureBillingTables();
    const overrideAmount = req.body?.override_amount ? Number(req.body.override_amount) : null;
    const usage = await calculateMonthlyUsageBill();
    const finalAmount = overrideAmount && overrideAmount >= 1 ? overrideAmount : usage.totalAmount;

    await pool.query(
      'UPDATE subscriptions SET amount_due = ?, usage_breakdown_json = ? WHERE id = 1',
      [finalAmount, JSON.stringify(usage.breakdown)]
    );

    res.json({ success: true, amount_due: finalAmount, breakdown: usage.breakdown });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createOrder = async (req, res) => {
  try {
    await ensureBillingTables();
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(500).json({ success: false, message: 'Razorpay keys not configured on server.' });
    }

    const [rows] = await pool.query('SELECT * FROM subscriptions ORDER BY id ASC LIMIT 1');
    const sub = rows[0];
    if (!sub) {
      return res.status(404).json({ success: false, message: 'Subscription record not found.' });
    }

    const amountInr = Number(sub.amount_due || 1);
    const amountPaise = Math.round(amountInr * 100);
    const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    const rzpResp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `mvds_sub_${sub.id}_${Date.now()}`,
        notes: { client: sub.client_name, app: 'MVDS' }
      })
    });

    const order = await rzpResp.json();
    if (!rzpResp.ok || !order.id) {
      return res.status(400).json({ success: false, message: order?.error?.description || 'Razorpay order creation failed.' });
    }

    await pool.query(
      'INSERT INTO payments (subscription_id, amount, currency, razorpay_order_id, status) VALUES (?, ?, ?, ?, ?)',
      [sub.id, amountInr, 'INR', order.id, 'CREATED']
    );

    const host = req.get('host');
    const proto = host && host.includes('lytic.co.in') ? 'https' : req.protocol;
    const checkoutUrl = `${proto}://${host}/api/mvds/billing/checkout/${order.id}`;

    res.json({
      success: true,
      order_id: order.id,
      amount: amountInr,
      currency: 'INR',
      key_id: keyId,
      checkout_url: checkoutUrl
    });
  } catch (err) {
    console.error('createOrder error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.renderCheckoutPage = async (req, res) => {
  const { orderId } = req.params;
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';

  const [payRows] = await pool.query('SELECT * FROM payments WHERE razorpay_order_id = ? LIMIT 1', [orderId]);
  const payment = payRows[0];
  if (!payment) {
    return res.status(404).send('<h2>Order not found</h2>');
  }

  const amountPaise = Math.round(Number(payment.amount) * 100);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MVDS Server Maintenance Payment</title>
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <style>
    body { font-family: -apple-system, sans-serif; background: #0F172A; color: #F8FAFC; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; }
    .card { background: #FFF; color: #0F172A; border-radius: 14px; padding: 26px; max-width: 400px; width: 100%; text-align: center; }
    .amt { font-size: 32px; font-weight: 800; color: #047857; margin: 12px 0; }
    button { background: #0F172A; color: #FFF; border: none; border-radius: 10px; padding: 13px 20px; font-size: 15px; font-weight: 700; width: 100%; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <h2 style="margin:0 0 6px;">LYTIC · MVDS Server Bill</h2>
    <p style="color:#475569;font-size:13.5px;margin:0;">Mani Auto Consulting</p>
    <div class="amt">₹${Number(payment.amount).toFixed(2)}</div>
    <p id="statusMsg" style="font-size:13px;color:#475569;margin-bottom:16px;">Click below to complete UPI / Card payment and unlock MVDS.</p>
    <button id="payBtn" onclick="openPay()">Pay ₹${Number(payment.amount).toFixed(2)} Now</button>
  </div>
  <script>
    function openPay() {
      var rzp = new Razorpay({
        key: "${keyId}",
        amount: "${amountPaise}",
        currency: "INR",
        name: "LYTIC Technologies",
        description: "MVDS Cloud Server & Usage Bill",
        order_id: "${orderId}",
        handler: async function (response) {
          document.getElementById('statusMsg').innerText = 'Verifying payment...';
          const res = await fetch('/api/mvds/billing/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response)
          });
          const data = await res.json();
          if (data.success) {
            document.getElementById('statusMsg').innerHTML = '<strong style="color:#047857;">Payment Verified! Return to the MVDS App and tap Refresh.</strong>';
            document.getElementById('payBtn').style.display = 'none';
          } else {
            document.getElementById('statusMsg').innerText = 'Verification failed: ' + (data.message || 'Retry');
          }
        },
        theme: { color: "#0F172A" }
      });
      rzp.open();
    }
    window.onload = openPay;
  </script>
</body>
</html>`);
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing Razorpay payment fields.' });
    }

    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSig !== razorpay_signature) {
      await pool.query(
        "UPDATE payments SET status = 'FAILED', razorpay_payment_id = ? WHERE razorpay_order_id = ?",
        [razorpay_payment_id, razorpay_order_id]
      );
      return res.status(400).json({ success: false, message: 'Invalid payment signature.' });
    }

    await pool.query(
      "UPDATE payments SET status = 'PAID', razorpay_payment_id = ?, razorpay_signature = ?, paid_at = NOW() WHERE razorpay_order_id = ?",
      [razorpay_payment_id, razorpay_signature, razorpay_order_id]
    );

    const nextUsage = await calculateMonthlyUsageBill();
    await pool.query(
      `UPDATE subscriptions
       SET status = 'ACTIVE',
           from_date = CURDATE(),
           to_date = DATE_ADD(CURDATE(), INTERVAL 30 DAY),
           amount_due = ?,
           usage_breakdown_json = ?
       WHERE id = 1`,
      [nextUsage.totalAmount, JSON.stringify(nextUsage.breakdown)]
    );

    res.json({ success: true, message: 'Payment verified and MVDS subscription activated for 30 days!' });
  } catch (err) {
    console.error('verifyPayment error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};
