# 🚀 Инструкция по запуску La Flora CRM

## Требования

- **Node.js** >= 18.x
- **npm** или **yarn**
- **Docker** и **Docker Compose** (опционально, для PostgreSQL)
- Или **PostgreSQL** >= 14.x (для локальной установки)

---

## 📋 Шаг 1: Установка зависимостей

### Бэкенд
```bash
cd backend
npm install
```

### Фронтенд
```bash
cd frontend
npm install
```

---

## 🗄️ Шаг 2: Настройка базы данных

### Вариант А: Docker (рекомендуется)

1. Запустите PostgreSQL через Docker Compose:
```bash
docker-compose up -d
```

2. Проверьте что контейнер запущен:
```bash
docker ps
```

3. PgAdmin доступен по адресу: http://localhost:5050
   - Email: `admin@laflora.local`
   - Пароль: `admin`

### Вариант Б: Локальная PostgreSQL

1. Создайте базу данных:
```bash
createdb la_flora
```

2. Или через psql:
```sql
CREATE DATABASE la_flora;
CREATE USER laflora_user WITH PASSWORD 'laflora_password';
GRANT ALL PRIVILEGES ON DATABASE la_flora TO laflora_user;
```

---

## ⚙️ Шаг 3: Конфигурация

### Бэкенд

Скопируйте `.env.example` в `.env` в папке `backend`:
```bash
cd backend
cp .env.example .env
```

Отредактируйте `backend/.env` при необходимости:
```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=la_flora
DB_USER=laflora_user
DB_PASSWORD=laflora_password
JWT_SECRET=la-flora-super-secret-jwt-key-change-me-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Фронтенд

Создайте файл `.env` в папке `frontend`:
```bash
cd frontend
echo "REACT_APP_API_URL=http://localhost:3001/api" > .env
```

---

## 🏃 Шаг 4: Запуск приложения

### Запуск бэкенда

```bash
cd backend
npm run dev
```

Сервер запустится на порту **3001**: http://localhost:3001

Проверка работы API:
```bash
curl http://localhost:3001/api/health
```

### Запуск фронтенда

Откройте новый терминал:

```bash
cd frontend
npm start
```

Приложение откроется на порту **3000**: http://localhost:3000

---

## 📱 Шаг 5: Установка как PWA

После запуска:

1. Откройте http://localhost:3000 в браузере Chrome/Edge
2. В адресной строке появится иконка установки (⊕ или 📥)
3. Нажмите "Установить" или "Добавить на главный экран"
4. Приложение появится на рабочем столе как отдельная программа

**На телефоне/планшете:**
- Откройте приложение в браузере
- Нажмите "Поделиться" → "На экран «Домой»" (iOS)
- Или "Добавить на главный экран" (Android)

---

## 🔐 Первый вход

Используйте тестовые данные (создаются автоматически при инициализации БД):

- **Email:** `admin@laflora.com`
- **Пароль:** `admin123`

Или зарегистрируйте нового пользователя через API:

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@laflora.com",
    "password": "admin123",
    "name": "Администратор",
    "role": "admin"
  }'
```

---

## 📊 API Endpoints

### Аутентификация
- `POST /api/auth/register` — Регистрация
- `POST /api/auth/login` — Вход
- `GET /api/auth/profile` — Профиль

### Товары
- `GET /api/products` — Список товаров
- `POST /api/products` — Создать товар
- `PUT /api/products/:id` — Обновить товар
- `DELETE /api/products/:id` — Удалить товар

### Склад
- `GET /api/warehouse/stock` — Остатки на складе
- `POST /api/warehouse/add` — Приход товаров
- `POST /api/warehouse/remove` — Расход товаров

### Букеты
- `GET /api/bouquets` — Список букетов
- `GET /api/bouquets/showcase` — Витрина
- `POST /api/bouquets` — Создать букет
- `PUT /api/bouquets/:id` — Обновить букет

### Заказы
- `GET /api/orders` — Список заказов
- `POST /api/orders` — Создать заказ
- `PUT /api/orders/:id/status` — Обновить статус
- `GET /api/orders/stats` — Статистика

### Календарь
- `GET /api/calendar/events` — События
- `POST /api/calendar/events` — Создать событие
- `PUT /api/calendar/events/:id` — Обновить событие

### Клиенты
- `GET /api/clients` — Список клиентов
- `POST /api/clients` — Создать клиента
- `GET /api/clients/mailing-list` — Список для рассылки

---

## 🔧 Интеграции

### WhatsApp Business API

1. Получите доступ к WhatsApp Business API:
   - https://business.whatsapp.com/
   
2. Или используйте сторонние сервисы:
   - Twilio: https://www.twilio.com/whatsapp
   - Gupshup: https://www.gupshup.io/

3. Добавьте credentials в `backend/.env`:
```env
WHATSAPP_API_URL=https://api.whatsapp.com
WHATSAPP_API_KEY=your-api-key
```

### Instagram API

1. Создайте приложение в Facebook Developers:
   - https://developers.facebook.com/

2. Получите Instagram Basic Display API credentials

3. Добавьте в `backend/.env`:
```env
INSTAGRAM_ACCESS_TOKEN=your-access-token
INSTAGRAM_BUSINESS_ACCOUNT_ID=your-business-account-id
```

---

## 🐛 Решение проблем

### Ошибка подключения к БД
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Решение:** Убедитесь что PostgreSQL запущен:
```bash
docker-compose up -d
# или
pg_ctl start
```

### Ошибка CORS
```
Access to XMLHttpRequest has been blocked by CORS policy
```
**Решение:** Проверьте `FRONTEND_URL` в `backend/.env`

### Порт занят
```
Error: listen EADDRINUSE: address already in use :::3001
```
**Решение:** Измените порт в `backend/.env`:
```env
PORT=3002
```

---

## 📁 Структура проекта

```
la-flora/
├── backend/              # Серверная часть (Node.js + Express)
│   ├── src/
│   │   ├── controllers/  # Контроллеры
│   │   ├── models/       # Модели Sequelize
│   │   ├── routes/       # Маршруты API
│   │   ├── services/     # Бизнес-логика
│   │   ├── middleware/   # Auth middleware
│   │   └── config/       # Конфигурация БД
│   └── uploads/          # Загруженные файлы
├── frontend/             # Клиентская часть (React + PWA)
│   ├── public/
│   │   ├── manifest.json # PWA manifest
│   │   └── service-worker.js
│   └── src/
│       ├── components/   # React компоненты
│       ├── pages/        # Страницы
│       ├── services/     # API сервисы
│       └── store/        # Redux store
├── docker-compose.yml    # Docker конфигурация
└── README.md
```

---

## 📞 Поддержка

При возникновении проблем:
1. Проверьте логи бэкенда в консоли
2. Откройте DevTools в браузере (F12) → Console
3. Убедитесь что все зависимости установлены

---

## 🎯 Дальнейшие шаги

1. **Наполните базу товаров:** Добавьте цветы, материалы, упаковки
2. **Создайте рецепты букетов:** Укажите состав и цены
3. **Добавьте клиентов:** Импортируйте базу или введите вручную
4. **Настройте уведомления:** Подключите WhatsApp/Instagram API
5. **Обучите команду:** Покажите флористам как работать с системой

---

**Готово!** 🎉 Ваша CRM система La Flora запущена и готова к работе!
