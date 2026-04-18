const express = require('express');
const router = express.Router();
const warehouseController = require('../controllers/warehouse.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/stock', warehouseController.getAllStock);
router.get('/stock/summary', warehouseController.getStockSummary);
router.get('/movements', warehouseController.getMovementHistory);
router.post('/add', warehouseController.addStock);
router.post('/remove', warehouseController.removeStock);

module.exports = router;
