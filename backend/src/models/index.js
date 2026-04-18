const { Sequelize } = require('sequelize');
const config = require('../config/database');

const sequelize = new Sequelize(
  config.development.database,
  config.development.username,
  config.development.password,
  {
    host: config.development.host,
    port: config.development.port,
    dialect: config.development.dialect,
    logging: config.development.logging,
    pool: config.development.pool
  }
);

// Проверка подключения
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Подключение к БД успешно');
  } catch (error) {
    console.error('❌ Ошибка подключения к БД:', error.message);
  }
}

testConnection();

module.exports = sequelize;
