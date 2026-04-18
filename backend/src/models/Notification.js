const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const Notification = sequelize.define('Notification', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('order_reminder', 'low_stock', 'order_status', 'birthday', 'custom'),
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  sentVia: {
    type: DataTypes.ARRAY(DataTypes.ENUM('app', 'whatsapp', 'email')),
    defaultValue: ['app']
  },
  sentAt: {
    type: DataTypes.DATE
  },
  relatedEntity: {
    type: DataTypes.STRING,
    comment: 'Тип связанной сущности (order, client, product)'
  },
  relatedEntityId: {
    type: DataTypes.INTEGER,
    comment: 'ID связанной сущности'
  }
}, {
  tableName: 'notifications',
  timestamps: true
});

module.exports = Notification;
