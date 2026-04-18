const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const dotenv = require('dotenv');
const path = require('path');

// Загрузка переменных окружения
dotenv.config();

// Импорт маршрутов
const productsRoutes = require('./routes/products.routes');
const warehouseRoutes = require('./routes/warehouse.routes');
const bouquetRoutes = require('./routes/bouquet.routes');
const recipeRoutes = require('./routes/recipe.routes');
const ordersRoutes = require('./routes/orders.routes');
const calendarRoutes = require('./routes/calendar.routes');
const clientsRoutes = require('./routes/clients.routes');
const authRoutes = require('./routes/auth.routes');
const notificationRoutes = require('./routes/notifications.routes');

// Импорт сервисов
const reminderService = require('./services/reminder.service');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet()); // Безопасность
app.use(cors({
  origin: ['http://localhost', 'http://localhost:80', 'http://localhost:3000', 'http://127.0.0.1', 'http://127.0.0.1:80', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(compression()); // Сжатие
app.use(morgan('dev')); // Логирование
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статика для загруженных файлов
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Маршруты API
app.use('/api/auth', authRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/warehouse', warehouseRoutes);
app.use('/api/bouquets', bouquetRoutes);
app.use('/api/recipes', recipeRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/calendar', calendarRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Обработка 404
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Внутренняя ошибка сервера'
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🌸 La Flora API запущен на порту ${PORT}`);
  
  // Запуск сервиса напоминаний
  reminderService.start();
});

module.exports = app;
