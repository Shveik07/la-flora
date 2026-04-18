# 📚 La Flora CRM — Документация

## Описание системы

La Flora CRM — это полноценная система управления цветочным магазином с поддержкой PWA (Progressive Web App).

---

## 🏗 Архитектура

### Backend
- **Node.js** + **Express.js** — REST API сервер
- **PostgreSQL** — реляционная база данных
- **Sequelize** — ORM для работы с БД
- **JWT** — аутентификация и авторизация
- **node-cron** — планировщик задач (напоминания)

### Frontend
- **React 18** — UI библиотека
- **Redux Toolkit** — управление состоянием
- **Material-UI** — компоненты интерфейса
- **FullCalendar** — календарь событий
- **PWA** — установка на устройства

---

## 📊 Модель данных

### Основные сущности

#### 1. Пользователи (users)
- `id`, `email`, `password`, `name`, `role`, `phone`, `isActive`
- Роли: `admin`, `manager`, `florist`

#### 2. Товары (products)
- `id`, `name`, `category`, `unit`, `purchasePrice`, `sellingPrice`, `minStock`
- Категории: `flowers`, `materials`, `sweets`, `baskets`, `boxes`, `other`

#### 3. Склад (warehouse_items)
- `id`, `productId`, `quantity`, `batchNumber`, `expiryDate`, `location`

#### 4. Букеты (bouquets)
- `id`, `name`, `description`, `photos`, `purchasePrice`, `sellingPrice`, `isShowcase`

#### 5. Рецепты (recipe_items)
- `id`, `bouquetId`, `productId`, `quantity`, `isOptional`

#### 6. Заказы (orders)
- `id`, `orderNumber`, `clientId`, `status`, `totalAmount`, `profit`
- Статусы: `new`, `confirmed`, `in_progress`, `assembled`, `ready`, `delivered`, `cancelled`

#### 7. Клиенты (clients)
- `id`, `name`, `phone`, `gender`, `email`, `birthday`, `totalOrders`, `totalSpent`

#### 8. Календарь (calendar_events)
- `id`, `title`, `type`, `startDate`, `orderId`, `clientId`, `floristId`
- Типы: `order`, `delivery`, `supply`, `florist_schedule`

#### 9. Уведомления (notifications)
- `id`, `userId`, `type`, `title`, `message`, `isRead`

---

## 🔌 API Reference

### Аутентификация

#### POST /api/auth/register
Регистрация нового пользователя

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "Имя",
  "role": "florist"
}
```

**Response:**
```json
{
  "user": { "id": 1, "email": "user@example.com", "name": "Имя", "role": "florist" },
  "token": "jwt-token-here"
}
```

#### POST /api/auth/login
Вход в систему

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

---

### Товары

#### GET /api/products
Получить список товаров

**Query Parameters:**
- `category` — фильтр по категории
- `isActive` — только активные
- `search` — поиск по названию

#### POST /api/products
Создать товар

**Request:**
```json
{
  "name": "Роза красная",
  "category": "flowers",
  "unit": "шт",
  "purchasePrice": 50,
  "sellingPrice": 150,
  "minStock": 20
}
```

---

### Склад

#### POST /api/warehouse/add
Приход товаров на склад

**Request:**
```json
{
  "productId": 1,
  "quantity": 100,
  "batchNumber": "BATCH-001",
  "expiryDate": "2024-12-31",
  "location": "Холодильник 1",
  "reason": "Поставка"
}
```

#### POST /api/warehouse/remove
Списание товаров

**Request:**
```json
{
  "productId": 1,
  "quantity": 10,
  "type": "expense",
  "reason": "Продажа букета"
}
```

---

### Букеты

#### POST /api/bouquets
Создать букет с рецептом

**Request:**
```json
{
  "name": "Красный бархат",
  "description": "Букет из 15 красных роз",
  "sellingPrice": 2500,
  "isShowcase": true,
  "recipeItems": [
    { "productId": 1, "quantity": 15 },
    { "productId": 5, "quantity": 1 },
    { "productId": 6, "quantity": 2 }
  ]
}
```

---

### Заказы

#### POST /api/orders
Создать заказ

**Request:**
```json
{
  "clientId": 1,
  "type": "bouquet",
  "items": [
    { "bouquetId": 1, "quantity": 1, "name": "Красный бархат" }
  ],
  "customerName": "Иван",
  "customerPhone": "+79001111111",
  "deliveryDate": "2024-03-30T14:00:00Z",
  "deliveryAddress": "ул. Пушкина, 10",
  "source": "whatsapp"
}
```

#### PUT /api/orders/:id/status
Обновить статус заказа

**Request:**
```json
{
  "status": "in_progress",
  "comment": "Флорист начал сборку"
}
```

---

### Клиенты

#### GET /api/clients/mailing-list
Получить список для рассылки

**Query Parameters:**
- `gender` — `male` или `female`
- `minOrders` — минимальное количество заказов
- `hasBirthday` — `true` для именинников

#### POST /api/clients
Создать клиента

**Request:**
```json
{
  "name": "Анна",
  "phone": "+79001234567",
  "gender": "female",
  "birthday": "1990-05-15"
}
```

---

## 🔔 Система уведомлений

### Типы уведомлений

1. **order_reminder** — напоминание о предзаказе (за 24 часа)
2. **low_stock** — товар заканчивается
3. **order_status** — изменение статуса заказа
4. **birthday** — день рождения клиента

### Напоминания

Сервис напоминаний работает через `node-cron`:
- Проверка каждые 30 минут
- Ежедневная проверка в 9:00

---

## 📱 PWA Функционал

### Установка
Приложение можно установить на:
- iOS (через Safari)
- Android (через Chrome)
- Desktop (через Chrome/Edge)

### Offline режим
- Кэширование статических ресурсов
- Работа без интернета (ограниченно)

### Push уведомления
- Поддержка Web Push API
- Интеграция с WhatsApp/Instagram

---

## 🔐 Безопасность

### Аутентификация
- JWT токены с сроком действия 7 дней
- Хеширование паролей через bcrypt
- Middleware для защиты маршрутов

### Авторизация
- Роли: `admin`, `manager`, `florist`
- Разные уровни доступа

---

## 🧪 Тестирование

### Backend тесты
```bash
cd backend
npm test
```

### Frontend тесты
```bash
cd frontend
npm test
```

---

## 📈 Развертывание

### Production сборка

#### Backend
```bash
cd backend
npm install
npm start
```

#### Frontend
```bash
cd frontend
npm install
npm run build
```

Скопируйте `build` папку на веб-сервер (Nginx/Apache).

### Переменные окружения (Production)

```env
# Backend
NODE_ENV=production
JWT_SECRET=secure-random-string
DB_HOST=production-db-host
DB_PASSWORD=secure-password
```

---

## 📝 Changelog

### v1.0.0
- ✅ Учет прихода товаров
- ✅ Складской учет
- ✅ Конструктор букетов
- ✅ Воронка заказов
- ✅ Календарь событий
- ✅ База клиентов
- ✅ Напоминания
- ✅ PWA поддержка
- 🔄 Интеграция с WhatsApp (требует настройки)
- 🔄 Интеграция с Instagram (требует настройки)

---

## 🤝 Вклад в проект

### Добавление нового функционала

1. Создайте ветку `feature/your-feature`
2. Внесите изменения
3. Протестируйте
4. Создайте Pull Request

### Код стайл
- Используйте ESLint
- Следуйте Airbnb Style Guide

---

## 📞 Поддержка

Вопросы и предложения направляйте разработчикам.
