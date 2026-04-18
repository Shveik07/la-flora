const sequelize = require('./index');
const User = require('./User');
const Product = require('./Product');
const WarehouseItem = require('./WarehouseItem');
const StockMovement = require('./StockMovement');
const Bouquet = require('./Bouquet');
const RecipeItem = require('./RecipeItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const OrderStatus = require('./OrderStatus');
const Client = require('./Client');
const CalendarEvent = require('./CalendarEvent');
const Notification = require('./Notification');

// Связи User - WarehouseItem (кто добавил)
WarehouseItem.belongsTo(User, { as: 'addedBy', foreignKey: 'userId' });

// Связи Product - WarehouseItem
WarehouseItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Product.hasMany(WarehouseItem, { foreignKey: 'productId', as: 'warehouseItems' });

// Связи Product - StockMovement
StockMovement.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Product.hasMany(StockMovement, { foreignKey: 'productId', as: 'stockMovements' });

// Связи Bouquet - RecipeItem
RecipeItem.belongsTo(Bouquet, { foreignKey: 'bouquetId', as: 'bouquet' });
Bouquet.hasMany(RecipeItem, { foreignKey: 'bouquetId', as: 'recipeItems', onDelete: 'CASCADE' });

// Связи Product - RecipeItem
RecipeItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Product.hasMany(RecipeItem, { foreignKey: 'productId', as: 'recipeItems' });

// Связи Client - Order
Order.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });
Client.hasMany(Order, { foreignKey: 'clientId', as: 'orders' });

// Связи Order - OrderItem
OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order', onDelete: 'CASCADE' });
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'orderItems', onDelete: 'CASCADE' });

// Связи Order - OrderStatus
OrderStatus.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Order.hasMany(OrderStatus, { foreignKey: 'orderId', as: 'statusHistory', onDelete: 'CASCADE' });

// Связи User - Order (флорист)
Order.belongsTo(User, { foreignKey: 'assignedFloristId', as: 'assignedFlorist' });
User.hasMany(Order, { foreignKey: 'assignedFloristId', as: 'assignedOrders' });

// Связи Order - CalendarEvent
CalendarEvent.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });
Order.hasOne(CalendarEvent, { foreignKey: 'orderId', as: 'calendarEvent' });

// Связи Client - CalendarEvent
CalendarEvent.belongsTo(Client, { foreignKey: 'clientId', as: 'client' });

// Связи User - CalendarEvent (флорист)
CalendarEvent.belongsTo(User, { foreignKey: 'floristId', as: 'florist' });
User.hasMany(CalendarEvent, { foreignKey: 'floristId', as: 'schedule' });

// Связи User - Notification
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });

module.exports = {
  sequelize,
  User,
  Product,
  WarehouseItem,
  StockMovement,
  Bouquet,
  RecipeItem,
  Order,
  OrderItem,
  OrderStatus,
  Client,
  CalendarEvent,
  Notification
};
