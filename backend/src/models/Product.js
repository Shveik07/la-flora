const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  category: {
    type: DataTypes.ENUM('flowers', 'materials', 'sweets', 'baskets', 'boxes', 'other'),
    allowNull: false,
    defaultValue: 'other'
  },
  unit: {
    type: DataTypes.STRING,
    defaultValue: 'шт'
  },
  purchasePrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  sellingPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  minStock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Минимальный остаток для уведомления'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  description: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'products',
  timestamps: true
});

module.exports = Product;
