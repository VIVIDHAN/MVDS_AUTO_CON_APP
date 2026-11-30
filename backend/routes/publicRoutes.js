const express = require('express');
const router = express.Router();
const publicVehicleController = require('../controllers/publicVehicleController');

// Public endpoints - No authentication required, strictly whitelisted data only
router.get('/info', publicVehicleController.getMeta);
router.get('/vehicles', publicVehicleController.getAll);
router.get('/vehicles/:id', publicVehicleController.getById);

module.exports = router;
