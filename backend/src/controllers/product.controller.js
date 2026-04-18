const { Product, WarehouseItem, StockMovement } = require('../models/associations');
const { Op } = require('sequelize');

// Получить все товары с остатками
exports.getAll = async (req, res, next) => {
  try {
    const { category, isActive, search } = req.query;
    
    const where = {};
    
    if (category) {
      where.category = category;
    }
    
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    
    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }

    const products = await Product.findAll({
      where,
      include: [{
        model: WarehouseItem,
        as: 'warehouseItems',
        attributes: ['id', 'quantity', 'batchNumber', 'expiryDate', 'location']
      }],
      order: [['createdAt', 'DESC']]
    });

    // Подсчет общего количества по каждому товару
    const productsWithStock = products.map(product => {
      const totalQuantity = product.warehouseItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      return {
        ...product.toJSON(),
        totalQuantity
      };
    });

    res.json({ products: productsWithStock });
  } catch (error) {
    next(error);
  }
};

// Получить товар по ID
exports.getById = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{
        model: WarehouseItem,
        as: 'warehouseItems'
      }, {
        model: StockMovement,
        as: 'stockMovements',
        limit: 10,
        order: [['createdAt', 'DESC']]
      }]
    });

    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    res.json({ product });
  } catch (error) {
    next(error);
  }
};

// Создать товар
exports.create = async (req, res, next) => {
  try {
    const { name, category, unit, purchasePrice, sellingPrice, minStock, description } = req.body;

    const product = await Product.create({
      name,
      category,
      unit,
      purchasePrice,
      sellingPrice,
      minStock,
      description
    });

    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
};

// Обновить товар
exports.update = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    const { name, category, unit, purchasePrice, sellingPrice, minStock, description, isActive } = req.body;

    if (name) product.name = name;
    if (category) product.category = category;
    if (unit) product.unit = unit;
    if (purchasePrice) product.purchasePrice = purchasePrice;
    if (sellingPrice) product.sellingPrice = sellingPrice;
    if (minStock !== undefined) product.minStock = minStock;
    if (description) product.description = description;
    if (isActive !== undefined) product.isActive = isActive;

    await product.save();

    res.json({ product });
  } catch (error) {
    next(error);
  }
};

// Удалить товар (мягкое удаление)
exports.delete = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }

    product.isActive = false;
    await product.save();

    res.json({ message: 'Товар удален' });
  } catch (error) {
    next(error);
  }
};

// Получить товары с низким остатком
exports.getLowStock = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      include: [{
        model: WarehouseItem,
        as: 'warehouseItems'
      }]
    });

    const lowStockProducts = products.filter(product => {
      const totalQuantity = product.warehouseItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      return totalQuantity <= product.minStock;
    });

    res.json({ products: lowStockProducts });
  } catch (error) {
    next(error);
  }
};
