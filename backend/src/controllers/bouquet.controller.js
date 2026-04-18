const { Bouquet, RecipeItem, Product, sequelize } = require('../models/associations');
const { Op } = require('sequelize');

// Получить все букеты
exports.getAll = async (req, res, next) => {
  try {
    const { isActive, isShowcase, search } = req.query;
    
    const where = {};
    
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    
    if (isShowcase !== undefined) {
      where.isShowcase = isShowcase === 'true';
    }
    
    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }

    const bouquets = await Bouquet.findAll({
      where,
      include: [{
        model: RecipeItem,
        as: 'recipeItems',
        include: [{
          model: Product,
          as: 'product'
        }]
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({ bouquets });
  } catch (error) {
    next(error);
  }
};

// Получить букет по ID
exports.getById = async (req, res, next) => {
  try {
    const bouquet = await Bouquet.findByPk(req.params.id, {
      include: [{
        model: RecipeItem,
        as: 'recipeItems',
        include: [{
          model: Product,
          as: 'product'
        }]
      }]
    });

    if (!bouquet) {
      return res.status(404).json({ error: 'Букет не найден' });
    }

    // Увеличиваем счетчик просмотров
    bouquet.views += 1;
    await bouquet.save();

    res.json({ bouquet });
  } catch (error) {
    next(error);
  }
};

// Создать букет
exports.create = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { name, description, photos, sellingPrice, recipeItems, isShowcase } = req.body;

    // Сначала рассчитываем себестоимость из рецепта
    let purchasePrice = 0;
    
    if (recipeItems && recipeItems.length > 0) {
      for (const item of recipeItems) {
        const product = await Product.findByPk(item.productId);
        if (product) {
          purchasePrice += parseFloat(product.purchasePrice) * item.quantity;
        }
      }
    }

    const bouquet = await Bouquet.create({
      name,
      description,
      photos: photos || [],
      purchasePrice,
      sellingPrice,
      isShowcase: isShowcase || false
    }, { transaction });

    // Добавляем компоненты рецепта
    if (recipeItems && recipeItems.length > 0) {
      const recipeData = recipeItems.map(item => ({
        bouquetId: bouquet.id,
        productId: item.productId,
        quantity: item.quantity,
        isOptional: item.isOptional || false
      }));
      
      await RecipeItem.bulkCreate(recipeData, { transaction });
    }

    await transaction.commit();

    const createdBouquet = await Bouquet.findByPk(bouquet.id, {
      include: [{
        model: RecipeItem,
        as: 'recipeItems',
        include: [{
          model: Product,
          as: 'product'
        }]
      }]
    });

    res.status(201).json({ bouquet: createdBouquet });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Обновить букет
exports.update = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  
  try {
    const bouquet = await Bouquet.findByPk(req.params.id);
    
    if (!bouquet) {
      return res.status(404).json({ error: 'Букет не найден' });
    }

    const { name, description, photos, sellingPrice, isShowcase, isActive } = req.body;

    if (name) bouquet.name = name;
    if (description) bouquet.description = description;
    if (photos) bouquet.photos = photos;
    if (sellingPrice) bouquet.sellingPrice = sellingPrice;
    if (isShowcase !== undefined) bouquet.isShowcase = isShowcase;
    if (isActive !== undefined) bouquet.isActive = isActive;

    await bouquet.save({ transaction });

    // Если передан новый рецепт, пересчитываем себестоимость
    if (req.body.recipeItems) {
      // Удаляем старые компоненты
      await RecipeItem.destroy({ where: { bouquetId: bouquet.id }, transaction });
      
      // Добавляем новые
      let purchasePrice = 0;
      const recipeData = req.body.recipeItems.map(item => {
        purchasePrice += parseFloat(item.purchasePrice || 0) * item.quantity;
        return {
          bouquetId: bouquet.id,
          productId: item.productId,
          quantity: item.quantity,
          isOptional: item.isOptional || false
        };
      });
      
      await RecipeItem.bulkCreate(recipeData, { transaction });
      bouquet.purchasePrice = purchasePrice;
      await bouquet.save({ transaction });
    }

    await transaction.commit();

    const updatedBouquet = await Bouquet.findByPk(bouquet.id, {
      include: [{
        model: RecipeItem,
        as: 'recipeItems',
        include: [{
          model: Product,
          as: 'product'
        }]
      }]
    });

    res.json({ bouquet: updatedBouquet });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Удалить букет
exports.delete = async (req, res, next) => {
  try {
    const bouquet = await Bouquet.findByPk(req.params.id);
    
    if (!bouquet) {
      return res.status(404).json({ error: 'Букет не найден' });
    }

    bouquet.isActive = false;
    await bouquet.save();

    res.json({ message: 'Букет удален' });
  } catch (error) {
    next(error);
  }
};

// Получить букеты для витрины
exports.getShowcase = async (req, res, next) => {
  try {
    const bouquets = await Bouquet.findAll({
      where: {
        isActive: true,
        isShowcase: true
      },
      include: [{
        model: RecipeItem,
        as: 'recipeItems',
        include: [{
          model: Product,
          as: 'product'
        }]
      }],
      order: [['sales', 'DESC'], ['createdAt', 'DESC']]
    });

    res.json({ bouquets });
  } catch (error) {
    next(error);
  }
};

// Увеличить счетчик продаж
exports.incrementSales = async (req, res, next) => {
  try {
    const bouquet = await Bouquet.findByPk(req.params.id);
    
    if (!bouquet) {
      return res.status(404).json({ error: 'Букет не найден' });
    }

    bouquet.sales += 1;
    await bouquet.save();

    res.json({ sales: bouquet.sales });
  } catch (error) {
    next(error);
  }
};
