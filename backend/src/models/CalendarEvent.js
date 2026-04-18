const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const CalendarEvent = sequelize.define('CalendarEvent', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('order', 'delivery', 'supply', 'florist_schedule', 'other'),
    allowNull: false
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  endDate: {
    type: DataTypes.DATE
  },
  allDay: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  orderId: {
    type: DataTypes.INTEGER,
    comment: 'Ссылка на заказ если это предзаказ'
  },
  clientId: {
    type: DataTypes.INTEGER,
    comment: 'Клиент для предзаказа'
  },
  floristId: {
    type: DataTypes.INTEGER,
    comment: 'Флорист для графика работы'
  },
  description: {
    type: DataTypes.TEXT
  },
  color: {
    type: DataTypes.STRING,
    comment: 'Цвет события для календаря'
  },
  isReminderSent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Отправлено ли напоминание за 24 часа'
  }
}, {
  tableName: 'calendar_events',
  timestamps: true
});

module.exports = CalendarEvent;
