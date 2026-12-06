const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billingController');

router.get('/status', billingController.getBillingStatus);
router.post('/recalculate', billingController.recalculateUsageBill);
router.post('/create-order', billingController.createOrder);
router.get('/checkout/:orderId', billingController.renderCheckoutPage);
router.post('/verify', billingController.verifyPayment);

module.exports = router;
