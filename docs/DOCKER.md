# 🐳 Docker документация La Flora CRM

## Обзор

Проект полностью контейнеризован с использованием Docker и Docker Compose.

## Архитектура

```
┌─────────────────┐     ┌──────────────────┐
│   Nginx (80)    │────▶│  Backend (:3001) │
│   Frontend      │     │  Node.js API     │
└─────────────────┘     └────────┬─────────┘
                                 │
                    ┌────────────▼─────────┐
                    │   PostgreSQL (:5432) │
                    │      Database        │
                    └──────────────────────┘
```

## Сервисы

| Сервис | Порт | Описание |
|--------|------|----------|
| frontend | 80 | Nginx с React приложением |
| backend | 3001 | Node.js API сервер |
| postgres | 5432 | PostgreSQL база данных |
| pgadmin | 5050 | Веб-интерфейс для БД |

## Быстрый старт

### 1. Запуск

```bash
./start.sh
```

Или вручную:

```bash
docker-compose up -d
```

### 2. Проверка статуса

```bash
docker-compose ps
```

### 3. Просмотр логов

```bash
# Все логи
docker-compose logs -f

# Лог конкретного сервиса
docker-compose logs -f backend
```

### 4. Остановка

```bash
./stop.sh
```

Или:

```bash
docker-compose down
```

## Команды Docker

### Управление контейнерами

```bash
# Запуск
docker-compose up -d

# Остановка
docker-compose stop

# Перезапуск
docker-compose restart

# Полная остановка с удалением
docker-compose down

# Удаление с данными ( volumes )
docker-compose down -v
```

### Логи

```bash
# Просмотр логов
docker-compose logs

# Логи в реальном времени
docker-compose logs -f

# Логи конкретного сервиса
docker-compose logs backend
```

### Выполнение команд в контейнерах

```bash
# Backend консоль
docker-compose exec backend sh

# Database консоль
docker-compose exec postgres psql -U laflora_user -d la_flora

# Перезапуск backend
docker-compose restart backend
```

## Переменные окружения

Создайте файл `.env` в корне проекта:

```env
# JWT Secret (обязательно измените для production!)
JWT_SECRET=your-super-secret-key-change-me

# WhatsApp API (опционально)
WHATSAPP_API_URL=https://api.whatsapp.com
WHATSAPP_API_KEY=your-api-key

# Instagram API (опционально)
INSTAGRAM_ACCESS_TOKEN=your-token
INSTAGRAM_BUSINESS_ACCOUNT_ID=your-account-id
```

## База данных

### Подключение через PgAdmin

1. Откройте http://localhost:5050
2. Логин: `admin@laflora.local`
3. Пароль: `admin`
4. Добавьте сервер:
   - Host: `postgres`
   - Database: `la_flora`
   - Username: `laflora_user`
   - Password: `laflora_password`

### Подключение из хоста

```bash
psql -h localhost -U laflora_user -d la_flora
```

### Бэкап базы данных

```bash
# Создать бэкап
docker-compose exec postgres pg_dump -U laflora_user la_flora > backup.sql

# Восстановить из бэкапа
docker-compose exec -T postgres psql -U laflora_user -d la_flora < backup.sql
```

## Production развертывание

### 1. Подготовка сервера

```bash
# Установите Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Установите Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. Настройка

```bash
# Клонируйте репозиторий
git clone <repository-url> /opt/la-flora
cd /opt/la-flora

# Создайте .env файл
cp .env.example .env
nano .env  # Измените JWT_SECRET и другие настройки
```

### 3. Запуск

```bash
docker-compose up -d
```

### 4. Настройка Nginx для HTTPS (опционально)

Для production рекомендуется настроить HTTPS через reverse proxy:

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:80;
    }

    location /api/ {
        proxy_pass http://localhost:3001/api/;
    }
}
```

## Мониторинг

### Проверка здоровья

```bash
# Проверка контейнеров
docker-compose ps

# Проверка БД
docker-compose exec postgres pg_isready -U laflora_user

# Проверка API
curl http://localhost:3001/api/health
```

### Использование ресурсов

```bash
docker stats
```

## Решение проблем

### Контейнер не запускается

```bash
# Проверьте логи
docker-compose logs backend

# Пересоберите образ
docker-compose build --no-cache backend
docker-compose up -d backend
```

### Ошибка подключения к БД

```bash
# Проверьте что БД запущена
docker-compose ps postgres

# Проверьте логи БД
docker-compose logs postgres
```

### Сброс данных

```bash
# Полное удаление всех данных
docker-compose down -v

# Запуск с чистого листа
docker-compose up -d
```

### Обновление

```bash
# Pull новых образов
docker-compose pull

# Пересборка
docker-compose build

# Перезапуск
docker-compose up -d
```

## Volumes (тома)

| Том | Описание |
|-----|----------|
| postgres_data | Данные PostgreSQL |
| pgadmin_data | Данные PgAdmin |
| backend_uploads | Загруженные файлы |

### Экспорт volume

```bash
# Бэкап volume
docker run --rm -v la-flora_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres-backup.tar.gz -C /data .

# Восстановление volume
docker run --rm -v la-flora_postgres_data:/data -v $(pwd):/backup alpine tar xzf /backup/postgres-backup.tar.gz -C /data
```

## Сеть

Все сервисы находятся в сети `la-flora-network`.

```bash
# Просмотр сети
docker network inspect la-flora-network

# Проверка подключения
docker-compose exec backend ping postgres
```

---

**Готово!** 🎉 Ваша La Flora CRM работает в Docker!
