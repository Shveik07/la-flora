const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/', orderController.getAll);
router.get('/stats', orderController.getStats);
router.get('/:id', orderController.getById);
router.post('/', orderController.create);
router.put('/:id/status', orderController.updateStatus);
router.put('/:id/payment', orderController.updatePayment);
router.put('/:id/assign', orderController.assignFlorist);
router.delete('/:id', orderController.delete);

module.exports = router;
