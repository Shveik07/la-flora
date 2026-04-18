-- La Flora CRM - SQL Script для инициализации базы данных
-- PostgreSQL

-- Создание таблиц (если используются без Sequelize migrations)

-- Пользователи
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'florist',
    phone VARCHAR(50),
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Товары
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(50) DEFAULT 'other',
    unit VARCHAR(50) DEFAULT 'шт',
    "purchasePrice" DECIMAL(10,2) NOT NULL,
    "sellingPrice" DECIMAL(10,2) NOT NULL,
    "minStock" INTEGER DEFAULT 0,
    "isActive" BOOLEAN DEFAULT true,
    description TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Склад
CREATE TABLE IF NOT EXISTS warehouse_items (
    id SERIAL PRIMARY KEY,
    "productId" INTEGER REFERENCES products(id),
    quantity INTEGER DEFAULT 0,
    "batchNumber" VARCHAR(100),
    "expiryDate" DATE,
    location VARCHAR(255),
    "userId" INTEGER REFERENCES users(id),
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Движения склада
CREATE TABLE IF NOT EXISTS stock_movements (
    id SERIAL PRIMARY KEY,
    "productId" INTEGER REFERENCES products(id),
    type VARCHAR(50) NOT NULL,
    quantity INTEGER NOT NULL,
    reason VARCHAR(255),
    "orderId" INTEGER,
    "userId" INTEGER REFERENCES users(id),
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Букеты
CREATE TABLE IF NOT EXISTS bouquets (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    photos TEXT[],
    "purchasePrice" DECIMAL(10,2) NOT NULL,
    "sellingPrice" DECIMAL(10,2) NOT NULL,
    "isActive" BOOLEAN DEFAULT true,
    "isShowcase" BOOLEAN DEFAULT false,
    views INTEGER DEFAULT 0,
    sales INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Рецепты букетов
CREATE TABLE IF NOT EXISTS recipe_items (
    id SERIAL PRIMARY KEY,
    "bouquetId" INTEGER REFERENCES bouquets(id) ON DELETE CASCADE,
    "productId" INTEGER REFERENCES products(id),
    quantity INTEGER NOT NULL,
    "isOptional" BOOLEAN DEFAULT false,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Клиенты
CREATE TABLE IF NOT EXISTS clients (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) UNIQUE NOT NULL,
    gender VARCHAR(20) DEFAULT 'not_specified',
    email VARCHAR(255),
    birthday DATE,
    "totalOrders" INTEGER DEFAULT 0,
    "totalSpent" DECIMAL(10,2) DEFAULT 0,
    "lastOrderDate" TIMESTAMP,
    notes TEXT,
    "isBlacklisted" BOOLEAN DEFAULT false,
    source VARCHAR(50) DEFAULT 'walk-in',
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Заказы
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    "orderNumber" VARCHAR(50) UNIQUE NOT NULL,
    "clientId" INTEGER REFERENCES clients(id),
    type VARCHAR(50) DEFAULT 'bouquet',
    status VARCHAR(50) DEFAULT 'new',
    "totalAmount" DECIMAL(10,2) NOT NULL,
    "purchaseAmount" DECIMAL(10,2),
    profit DECIMAL(10,2),
    "paymentStatus" VARCHAR(50) DEFAULT 'unpaid',
    "paidAmount" DECIMAL(10,2) DEFAULT 0,
    "deliveryDate" TIMESTAMP,
    "deliveryAddress" TEXT,
    "customerName" VARCHAR(255),
    "customerPhone" VARCHAR(50),
    "customerComment" TEXT,
    "internalComment" TEXT,
    "assignedFloristId" INTEGER REFERENCES users(id),
    source VARCHAR(50) DEFAULT 'walk-in',
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Элементы заказа
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    "orderId" INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    "productId" INTEGER,
    "bouquetId" INTEGER,
    name VARCHAR(255) NOT NULL,
    quantity INTEGER DEFAULT 1,
    "purchasePrice" DECIMAL(10,2) NOT NULL,
    "sellingPrice" DECIMAL(10,2) NOT NULL,
    "totalPrice" DECIMAL(10,2) NOT NULL,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- История статусов заказа
CREATE TABLE IF NOT EXISTS order_statuses (
    id SERIAL PRIMARY KEY,
    "orderId" INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL,
    "userId" INTEGER REFERENCES users(id),
    comment TEXT,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Календарь
CREATE TABLE IF NOT EXISTS calendar_events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    "startDate" TIMESTAMP NOT NULL,
    "endDate" TIMESTAMP,
    "allDay" BOOLEAN DEFAULT false,
    "orderId" INTEGER REFERENCES orders(id),
    "clientId" INTEGER REFERENCES clients(id),
    "floristId" INTEGER REFERENCES users(id),
    description TEXT,
    color VARCHAR(50),
    "isReminderSent" BOOLEAN DEFAULT false,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Уведомления
CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    "userId" INTEGER REFERENCES users(id),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    "isRead" BOOLEAN DEFAULT false,
    "sentVia" TEXT[],
    "sentAt" TIMESTAMP,
    "relatedEntity" VARCHAR(50),
    "relatedEntityId" INTEGER,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Индексы для производительности
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_warehouse_product ON warehouse_items("productId");
CREATE INDEX idx_bouquets_showcase ON bouquets("isShowcase");
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_client ON orders("clientId");
CREATE INDEX idx_clients_phone ON clients(phone);
CREATE INDEX idx_calendar_start ON calendar_events("startDate");
CREATE INDEX idx_notifications_user ON notifications("userId");

-- Тестовые данные
-- Хеш для пароля 'admin123' (bcrypt, salt rounds: 10)
INSERT INTO users (email, password, name, role, phone) VALUES
('admin@laflora.com', '$2a$10$578ji/NdKil4Uk1bYz5I5OGRzW8VS1URV9ZBKZcOWCg7ks7z7MPYe', 'Администратор', 'admin', '+79990000000');

INSERT INTO products (name, category, unit, "purchasePrice", "sellingPrice", "minStock") VALUES
('Роза красная 50см', 'flowers', 'шт', 50, 150, 20),
('Роза белая 50см', 'flowers', 'шт', 45, 140, 20),
('Тюльпан', 'flowers', 'шт', 30, 90, 30),
('Хризантема', 'flowers', 'шт', 40, 120, 25),
('Упаковка крафт', 'materials', 'шт', 15, 50, 50),
('Лента атласная', 'materials', 'м', 5, 20, 100),
('Корзина малая', 'baskets', 'шт', 100, 300, 10),
('Коробка шляпная', 'boxes', 'шт', 150, 400, 15),
('Конфеты Raffaello', 'sweets', 'шт', 50, 150, 30);

INSERT INTO clients (name, phone, gender, email) VALUES
('Иван Петров', '+79001111111', 'male', 'ivan@example.com'),
('Мария Сидорова', '+79002222222', 'female', 'maria@example.com'),
('Елена Козлова', '+79003333333', 'female', 'elena@example.com');
