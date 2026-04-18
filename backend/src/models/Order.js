const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  orderNumber: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    comment: 'Номер заказа (генерируется автоматически)'
  },
  clientId: {
    type: DataTypes.INTEGER,
    references: {
      model: 'clients',
      key: 'id'
    }
  },
  type: {
    type: DataTypes.ENUM('bouquet', 'product', 'mixed'),
    defaultValue: 'bouquet'
  },
  status: {
    type: DataTypes.ENUM(
      'new',           // Новый
      'confirmed',     // Подтвержден
      'in_progress',   // В работе
      'assembled',     // Собран
      'ready',         // Готов к выдаче
      'delivered',     // Доставлен/Выдан
      'cancelled',     // Отменен
      'refunded'       // Возврат
    ),
    defaultValue: 'new'
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  purchaseAmount: {
    type: DataTypes.DECIMAL(10, 2),
    comment: 'Себестоимость заказа'
  },
  profit: {
    type: DataTypes.DECIMAL(10, 2),
    comment: 'Прибыль (totalAmount - purchaseAmount)'
  },
  paymentStatus: {
    type: DataTypes.ENUM('unpaid', 'partial', 'paid'),
    defaultValue: 'unpaid'
  },
  paidAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  deliveryDate: {
    type: DataTypes.DATE
  },
  deliveryAddress: {
    type: DataTypes.TEXT
  },
  customerName: {
    type: DataTypes.STRING
  },
  customerPhone: {
    type: DataTypes.STRING
  },
  customerComment: {
    type: DataTypes.TEXT
  },
  internalComment: {
    type: DataTypes.TEXT,
    comment: 'Внутренний комментарий для команды'
  },
  assignedFloristId: {
    type: DataTypes.INTEGER,
    comment: 'Назначенный флорист'
  },
  source: {
    type: DataTypes.ENUM('walk-in', 'whatsapp', 'instagram', 'phone', 'website'),
    defaultValue: 'walk-in'
  }
}, {
  tableName: 'orders',
  timestamps: true
});

module.exports = Order;
