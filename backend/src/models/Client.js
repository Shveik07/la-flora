const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const Client = sequelize.define('Client', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'not_specified'),
    defaultValue: 'not_specified',
    comment: 'Для сегментированных рассылок'
  },
  email: {
    type: DataTypes.STRING
  },
  birthday: {
    type: DataTypes.DATEONLY,
    comment: 'День рождения для поздравлений'
  },
  totalOrders: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  totalSpent: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  lastOrderDate: {
    type: DataTypes.DATE
  },
  notes: {
    type: DataTypes.TEXT
  },
  isBlacklisted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  source: {
    type: DataTypes.ENUM('walk-in', 'whatsapp', 'instagram', 'phone', 'website', 'recommendation'),
    defaultValue: 'walk-in'
  }
}, {
  tableName: 'clients',
  timestamps: true
});

module.exports = Client;
