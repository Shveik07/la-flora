const express = require('express');
const router = express.Router();
const clientController = require('../controllers/client.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/', clientController.getAll);
router.get('/stats', clientController.getStats);
router.get('/mailing-list', clientController.getMailingList);
router.get('/:id', clientController.getById);
router.post('/', clientController.create);
router.post('/find-or-create', clientController.findOrCreateByPhone);
router.put('/:id', clientController.update);
router.post('/:id/blacklist', clientController.blacklist);
router.post('/:id/unblacklist', clientController.unblacklist);
router.delete('/:id', clientController.delete);

module.exports = router;
