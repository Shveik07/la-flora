const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const WarehouseItem = sequelize.define('WarehouseItem', {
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
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  batchNumber: {
    type: DataTypes.STRING,
    comment: 'Номер партии для отслеживания'
  },
  expiryDate: {
    type: DataTypes.DATEONLY,
    comment: 'Дата окончания срока годности (для цветов)'
  },
  location: {
    type: DataTypes.STRING,
    comment: 'Место хранения на складе'
  }
}, {
  tableName: 'warehouse_items',
  timestamps: true
});

module.exports = WarehouseItem;
