const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const StockMovement = sequelize.define('StockMovement', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'products',
      key: 'id'
    }
  },
  type: {
    type: DataTypes.ENUM('income', 'expense', 'writeoff', 'return'),
    allowNull: false
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  reason: {
    type: DataTypes.STRING,
    comment: 'Причина движения (поставка, продажа, списание, возврат)'
  },
  orderId: {
    type: DataTypes.INTEGER,
    comment: 'Ссылка на заказ если применимо'
  },
  userId: {
    type: DataTypes.INTEGER,
    comment: 'Кто выполнил операцию'
  }
}, {
  tableName: 'stock_movements',
  timestamps: true
});

module.exports = StockMovement;
