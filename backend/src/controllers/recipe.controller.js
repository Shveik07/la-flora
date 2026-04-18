const { RecipeItem, Bouquet, Product, sequelize } = require('../models/associations');

// Получить рецепт букета
exports.getRecipe = async (req, res, next) => {
  try {
    const recipeItems = await RecipeItem.findAll({
      where: { bouquetId: req.params.bouquetId },
      include: [{
        model: Product,
        as: 'product'
      }]
    });

    res.json({ recipeItems });
  } catch (error) {
    next(error);
  }
};

// Добавить компонент в рецепт
exports.addComponent = async (req, res, next) => {
  try {
    const { bouquetId, productId, quantity, isOptional } = req.body;

    const recipeItem = await RecipeItem.create({
      bouquetId,
      productId,
      quantity,
      isOptional: isOptional || false
    });

    const itemWithProduct = await RecipeItem.findByPk(recipeItem.id, {
      include: [{ model: Product, as: 'product' }]
    });

    // Пересчитываем себестоимость букета
    await recalculatePurchasePrice(bouquetId);

    res.status(201).json({ recipeItem: itemWithProduct });
  } catch (error) {
    next(error);
  }
};

// Обновить компонент рецепта
exports.updateComponent = async (req, res, next) => {
  try {
    const { quantity, isOptional } = req.body;
    
    const recipeItem = await RecipeItem.findByPk(req.params.id);
    
    if (!recipeItem) {
      return res.status(404).json({ error: 'Компонент не найден' });
    }

    if (quantity) recipeItem.quantity = quantity;
    if (isOptional !== undefined) recipeItem.isOptional = isOptional;

    await recipeItem.save();

    const itemWithProduct = await RecipeItem.findByPk(recipeItem.id, {
      include: [{ model: Product, as: 'product' }]
    });

    // Пересчитываем себестоимость букета
    await recalculatePurchasePrice(recipeItem.bouquetId);

    res.json({ recipeItem: itemWithProduct });
  } catch (error) {
    next(error);
  }
};

// Удалить компонент из рецепта
exports.removeComponent = async (req, res, next) => {
  try {
    const recipeItem = await RecipeItem.findByPk(req.params.id);
    
    if (!recipeItem) {
      return res.status(404).json({ error: 'Компонент не найден' });
    }

    const bouquetId = recipeItem.bouquetId;
    await recipeItem.destroy();

    // Пересчитываем себестоимость букета
    await recalculatePurchasePrice(bouquetId);

    res.json({ message: 'Компонент удален' });
  } catch (error) {
    next(error);
  }
};

// Вспомогательная функция для пересчета себестоимости
async function recalculatePurchasePrice(bouquetId) {
  const recipeItems = await RecipeItem.findAll({
    where: { bouquetId },
    include: [{ model: Product, as: 'product' }]
  });

  let purchasePrice = 0;
  for (const item of recipeItems) {
    if (item.product) {
      purchasePrice += parseFloat(item.product.purchasePrice) * item.quantity;
    }
  }

  const bouquet = await Bouquet.findByPk(bouquetId);
  if (bouquet) {
    bouquet.purchasePrice = purchasePrice;
    await bouquet.save();
  }
}

// Калькулятор себестоимости (без сохранения)
exports.calculateCost = async (req, res, next) => {
  try {
    const { components } = req.body; // [{ productId, quantity }]

    let totalPurchasePrice = 0;
    const detailedComponents = [];

    for (const component of components) {
      const product = await Product.findByPk(component.productId);
      if (product) {
        const cost = parseFloat(product.purchasePrice) * component.quantity;
        totalPurchasePrice += cost;
        detailedComponents.push({
          productId: product.id,
          name: product.name,
          quantity: component.quantity,
          unitPrice: parseFloat(product.purchasePrice),
          totalCost: cost
        });
      }
    }

    res.json({
      components: detailedComponents,
      totalPurchasePrice,
      suggestedSellingPrice: totalPurchasePrice * 2 // Рекомендуемая наценка 100%
    });
  } catch (error) {
    next(error);
  }
};
