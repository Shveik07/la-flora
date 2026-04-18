const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const OrderStatus = sequelize.define('OrderStatus', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'orders',
      key: 'id'
    }
  },
  status: {
    type: DataTypes.ENUM(
      'new',
      'confirmed',
      'in_progress',
      'assembled',
      'ready',
      'delivered',
      'cancelled',
      'refunded'
    ),
    allowNull: false
  },
  userId: {
    type: DataTypes.INTEGER,
    comment: 'Кто изменил статус'
  },
  comment: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'order_statuses',
  timestamps: true
});

module.exports = OrderStatus;
