const { DataTypes } = require('sequelize');
const sequelize = require('./index');

const RecipeItem = sequelize.define('RecipeItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  bouquetId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'bouquets',
      key: 'id'
    }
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
    comment: 'Количество единиц товара в рецепте'
  },
  isOptional: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'Опциональный компонент (можно заменить)'
  }
}, {
  tableName: 'recipe_items',
  timestamps: true
});

module.exports = RecipeItem;
