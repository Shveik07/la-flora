const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipe.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/bouquet/:bouquetId', recipeController.getRecipe);
router.post('/component', recipeController.addComponent);
router.put('/:id', recipeController.updateComponent);
router.delete('/:id', recipeController.removeComponent);
router.post('/calculate', recipeController.calculateCost);

module.exports = router;
