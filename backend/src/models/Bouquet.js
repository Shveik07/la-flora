const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const Bouquet = sequelize.define('Bouquet', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  photos: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: [],
    comment: 'Массив URL фотографий букета'
  },
  purchasePrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Себестоимость букета (сумма компонентов)'
  },
  sellingPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  isShowcase: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Показывать в онлайн-витрине'
  },
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Количество просмотров'
  },
  sales: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Количество продаж'
  }
}, {
  tableName: 'bouquets',
  timestamps: true
});

module.exports = Bouquet;
