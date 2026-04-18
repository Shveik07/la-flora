#!/bin/bash

# La Flora CRM - Docker запускающий скрипт

set -e

echo "🌸 La Flora CRM - Запуск в Docker"
echo "=================================="

# Проверяем наличие Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не найден. Установите Docker."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ docker-compose не найден. Установите Docker Compose."
    exit 1
fi

# Проверяем наличие .env файла
if [ ! -f .env ]; then
    echo "⚠️  Создаю .env файл из .env.example..."
    cp .env.example .env
    echo "✅ .env файл создан. Отредактируйте его при необходимости."
fi

# Запуск контейнеров
echo ""
echo "🚀 Запуск контейнеров..."
docker-compose up -d

# Ожидаем готовности БД
echo ""
echo "⏳ Ожидание готовности базы данных..."
sleep 10

# Проверка статуса
echo ""
echo "📊 Статус контейнеров:"
docker-compose ps

echo ""
echo "✅ La Flora CRM запущена!"
echo ""
echo "📱 Фронтенд: http://localhost"
echo "🔧 Backend API: http://localhost:3001"
echo "🗄️  PgAdmin: http://localhost:5050 (admin@laflora.local / admin)"
echo ""
echo "📋 Логи:"
echo "   docker-compose logs -f backend"
echo "   docker-compose logs -f frontend"
echo ""
echo "🛑 Остановка: docker-compose down"
echo "🗑️  Остановка с удалением данных: docker-compose down -v"
