const express = require('express');
const router = express.Router();
const bouquetController = require('../controllers/bouquet.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/', bouquetController.getAll);
router.get('/showcase', bouquetController.getShowcase);
router.get('/:id', bouquetController.getById);
router.post('/', bouquetController.create);
router.put('/:id', bouquetController.update);
router.delete('/:id', bouquetController.delete);
router.post('/:id/sales', bouquetController.incrementSales);

module.exports = router;
