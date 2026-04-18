const { WarehouseItem, StockMovement, Product, sequelize } = require('../models/associations');
const { Op } = require('sequelize');

// Получить все остатки на складе
exports.getAllStock = async (req, res, next) => {
  try {
    const { category, location } = req.query;
    
    const where = {};
    
    if (location) {
      where.location = location;
    }

    const include = [{
      model: Product,
      as: 'product'
    }];

    if (category) {
      include[0].where = { category };
    }

    const items = await WarehouseItem.findAll({
      where,
      include,
      order: [['createdAt', 'DESC']]
    });

    res.json({ items });
  } catch (error) {
    next(error);
  }
};

// Приход товаров (поставка)
exports.addStock = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { productId, quantity, batchNumber, expiryDate, location, reason } = req.body;
    const userId = req.user.userId;

    // Проверяем существующий товар с такой же партией и локацией
    let warehouseItem = await WarehouseItem.findOne({
      where: {
        productId,
        batchNumber: batchNumber || null,
        location: location || null
      }
    });

    if (warehouseItem) {
      // Обновляем существующий
      warehouseItem.quantity += parseInt(quantity);
      if (expiryDate) warehouseItem.expiryDate = expiryDate;
      await warehouseItem.save({ transaction });
    } else {
      // Создаем новый
      warehouseItem = await WarehouseItem.create({
        productId,
        quantity: parseInt(quantity),
        batchNumber,
        expiryDate,
        location
      }, { transaction });
    }

    // Создаем запись о движении
    await StockMovement.create({
      productId,
      type: 'income',
      quantity: parseInt(quantity),
      reason: reason || 'Поставка',
      userId,
      orderId: null
    }, { transaction });

    await transaction.commit();

    const updatedItem = await WarehouseItem.findByPk(warehouseItem.id, {
      include: [{ model: Product, as: 'product' }]
    });

    res.status(201).json({ 
      message: 'Товары добавлены на склад',
      item: updatedItem
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Расход товаров (продажа, списание)
exports.removeStock = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { productId, quantity, type, reason, orderId } = req.body;
    const userId = req.user.userId;

    if (!['expense', 'writeoff', 'return'].includes(type)) {
      return res.status(400).json({ error: 'Неверный тип операции' });
    }

    // Находим товары на складе (сначала старые партии)
    const warehouseItems = await WarehouseItem.findAll({
      where: { productId },
      order: [['expiryDate', 'ASC NULLS LAST'], ['createdAt', 'ASC']],
      transaction
    });

    let remainingQty = parseInt(quantity);
    let totalRemoved = 0;

    for (const item of warehouseItems) {
      if (remainingQty <= 0) break;

      if (item.quantity >= remainingQty) {
        // Забираем частично из этой партии
        item.quantity -= remainingQty;
        totalRemoved += remainingQty;
        remainingQty = 0;
      } else {
        // Забираем всю партию
        remainingQty -= item.quantity;
        totalRemoved += item.quantity;
        item.quantity = 0;
      }

      await item.save({ transaction });
    }

    if (totalRemoved < parseInt(quantity)) {
      await transaction.rollback();
      return res.status(400).json({ 
        error: 'Недостаточно товара на складе',
        available: totalRemoved,
        requested: quantity
      });
    }

    // Создаем запись о движении
    await StockMovement.create({
      productId,
      type,
      quantity: totalRemoved,
      reason: reason || (type === 'expense' ? 'Продажа' : 'Списание'),
      userId,
      orderId: orderId || null
    }, { transaction });

    await transaction.commit();

    res.json({ 
      message: 'Товары списаны со склада',
      quantity: totalRemoved
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Получить историю движений
exports.getMovementHistory = async (req, res, next) => {
  try {
    const { productId, type, startDate, endDate, limit = 50 } = req.query;

    const where = {};
    
    if (productId) where.productId = productId;
    if (type) where.type = type;
    
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = startDate;
      if (endDate) where.createdAt[Op.lte] = endDate;
    }

    const movements = await StockMovement.findAll({
      where,
      include: [{
        model: Product,
        as: 'product'
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    res.json({ movements });
  } catch (error) {
    next(error);
  }
};

// Получить сводку по складу
exports.getStockSummary = async (req, res, next) => {
  try {
    const summary = await WarehouseItem.findAll({
      attributes: [
        'productId',
        [sequelize.fn('SUM', sequelize.col('quantity')), 'totalQuantity']
      ],
      group: ['productId'],
      include: [{
        model: Product,
        as: 'product'
      }]
    });

    res.json({ summary });
  } catch (error) {
    next(error);
  }
};
