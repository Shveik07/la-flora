const { Order, OrderItem, OrderStatus, Client, Bouquet, RecipeItem, WarehouseItem, Product, sequelize, CalendarEvent } = require('../models/associations');
const { Op } = require('sequelize');

// Генерация номера заказа
function generateOrderNumber() {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD-${year}${month}-${random}`;
}

// Получить все заказы с фильтрацией
exports.getAll = async (req, res, next) => {
  try {
    const { status, startDate, endDate, clientId, floristId, limit = 50 } = req.query;
    
    const where = {};
    
    if (status) where.status = status;
    if (clientId) where.clientId = clientId;
    if (floristId) where.assignedFloristId = floristId;
    
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = startDate;
      if (endDate) where.createdAt[Op.lte] = endDate;
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: Client, as: 'client' },
        { model: OrderItem, as: 'orderItems' },
        { model: OrderStatus, as: 'statusHistory', order: [['createdAt', 'DESC']] },
        { model: CalendarEvent, as: 'calendarEvent' }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// Получить заказ по ID
exports.getById = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [
        { model: Client, as: 'client' },
        { model: OrderItem, as: 'orderItems' },
        { model: OrderStatus, as: 'statusHistory', order: [['createdAt', 'DESC']] }
      ]
    });

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

// Создать заказ
exports.create = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      clientId,
      type,
      items,
      customerName,
      customerPhone,
      deliveryDate,
      deliveryAddress,
      customerComment,
      internalComment,
      source
    } = req.body;

    const orderNumber = generateOrderNumber();
    
    // Рассчитываем общую сумму
    let totalAmount = 0;
    let purchaseAmount = 0;
    
    const orderItemsData = [];
    
    for (const item of items) {
      let sellingPrice, purchasePrice;
      
      if (item.bouquetId) {
        const bouquet = await Bouquet.findByPk(item.bouquetId, {
          include: [{ model: RecipeItem, as: 'recipeItems' }]
        });
        sellingPrice = parseFloat(bouquet.sellingPrice);
        purchasePrice = parseFloat(bouquet.purchasePrice);
      } else if (item.productId) {
        const product = await Product.findByPk(item.productId);
        sellingPrice = parseFloat(product.sellingPrice);
        purchasePrice = parseFloat(product.purchasePrice);
      }
      
      const itemTotal = sellingPrice * item.quantity;
      totalAmount += itemTotal;
      purchaseAmount += purchasePrice * item.quantity;
      
      orderItemsData.push({
        productId: item.productId,
        bouquetId: item.bouquetId,
        name: item.name,
        quantity: item.quantity,
        purchasePrice,
        sellingPrice,
        totalPrice: itemTotal
      });
    }

    const profit = totalAmount - purchaseAmount;

    const order = await Order.create({
      orderNumber,
      clientId,
      type: type || 'mixed',
      status: 'new',
      totalAmount,
      purchaseAmount,
      profit,
      customerName,
      customerPhone,
      deliveryDate,
      deliveryAddress,
      customerComment,
      internalComment,
      source: source || 'walk-in',
      paymentStatus: 'unpaid',
      paidAmount: 0
    }, { transaction });

    // Создаем элементы заказа
    const createdItems = await OrderItem.bulkCreate(
      orderItemsData.map(item => ({ ...item, orderId: order.id })),
      { transaction }
    );

    // Создаем запись в истории статусов
    await OrderStatus.create({
      orderId: order.id,
      status: 'new',
      userId: req.user.userId,
      comment: 'Заказ создан'
    }, { transaction });

    // Создаем событие в календаре если есть дата доставки
    if (deliveryDate) {
      await CalendarEvent.create({
        title: `Предзаказ: ${orderNumber}`,
        type: 'order',
        startDate: deliveryDate,
        orderId: order.id,
        clientId,
        description: customerComment,
        color: '#4CAF50',
        isReminderSent: false
      }, { transaction });
    }

    await transaction.commit();

    const fullOrder = await Order.findByPk(order.id, {
      include: [
        { model: Client, as: 'client' },
        { model: OrderItem, as: 'orderItems' }
      ]
    });

    res.status(201).json({ order: fullOrder });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Обновить статус заказа
exports.updateStatus = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { status, comment } = req.body;
    const userId = req.user.userId;

    const order = await Order.findByPk(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    const oldStatus = order.status;
    order.status = status;
    await order.save({ transaction });

    // Создаем запись в истории статусов
    await OrderStatus.create({
      orderId: order.id,
      status,
      userId,
      comment: comment || `Статус изменен с ${oldStatus} на ${status}`
    }, { transaction });

    // Если заказ перешел в статус "delivered", обновляем клиента
    if (status === 'delivered' && order.clientId) {
      const client = await Client.findByPk(order.clientId);
      if (client) {
        client.totalOrders += 1;
        client.totalSpent = parseFloat(client.totalSpent) + parseFloat(order.totalAmount);
        client.lastOrderDate = new Date();
        await client.save({ transaction });
      }
    }

    // Если заказ отменен, возвращаем товары на склад
    if (status === 'cancelled') {
      await returnItemsToStock(order, transaction);
    }

    await transaction.commit();

    const updatedOrder = await Order.findByPk(order.id, {
      include: [
        { model: Client, as: 'client' },
        { model: OrderItem, as: 'orderItems' },
        { model: OrderStatus, as: 'statusHistory' }
      ]
    });

    res.json({ order: updatedOrder });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Вернуть товары на склад при отмене
async function returnItemsToStock(order, transaction) {
  const orderItems = await OrderItem.findAll({ where: { orderId: order.id } });
  
  for (const item of orderItems) {
    if (item.bouquetId) {
      // Возвращаем компоненты букета
      const recipeItems = await RecipeItem.findAll({ where: { bouquetId: item.bouquetId } });
      for (const recipeItem of recipeItems) {
        let warehouseItem = await WarehouseItem.findOne({
          where: { productId: recipeItem.productId },
          transaction
        });
        
        if (warehouseItem) {
          warehouseItem.quantity += recipeItem.quantity;
          await warehouseItem.save({ transaction });
        }
      }
    } else if (item.productId) {
      // Возвращаем товар
      let warehouseItem = await WarehouseItem.findOne({
        where: { productId: item.productId },
        transaction
      });
      
      if (warehouseItem) {
        warehouseItem.quantity += item.quantity;
        await warehouseItem.save({ transaction });
      }
    }
  }
}

// Обновить оплату
exports.updatePayment = async (req, res, next) => {
  try {
    const { paidAmount, paymentStatus } = req.body;

    const order = await Order.findByPk(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    if (paidAmount !== undefined) order.paidAmount = paidAmount;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    await order.save();

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

// Назначить флориста
exports.assignFlorist = async (req, res, next) => {
  try {
    const { floristId } = req.body;

    const order = await Order.findByPk(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    order.assignedFloristId = floristId;
    await order.save();

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

// Удалить заказ
exports.delete = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    await order.destroy();

    res.json({ message: 'Заказ удален' });
  } catch (error) {
    next(error);
  }
};

// Получить статистику по заказам
exports.getStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    const where = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = startDate;
      if (endDate) where.createdAt[Op.lte] = endDate;
    }

    const orders = await Order.findAll({ where });

    const stats = {
      total: orders.length,
      byStatus: {},
      totalRevenue: 0,
      totalProfit: 0,
      averageOrderValue: 0
    };

    orders.forEach(order => {
      // По статусам
      stats.byStatus[order.status] = (stats.byStatus[order.status] || 0) + 1;
      
      // Только завершенные заказы
      if (order.status === 'delivered') {
        stats.totalRevenue += parseFloat(order.totalAmount);
        stats.totalProfit += parseFloat(order.profit || 0);
      }
    });

    if (stats.total > 0) {
      stats.averageOrderValue = stats.totalRevenue / orders.filter(o => o.status === 'delivered').length || 0;
    }

    res.json({ stats });
  } catch (error) {
    next(error);
  }
};
