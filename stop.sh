#!/bin/bash

# La Flora CRM - Docker останавливающий скрипт

echo "🌸 La Flora CRM - Остановка контейнеров"
echo "======================================="

# Проверяем наличие docker-compose.yml
if [ ! -f docker-compose.yml ]; then
    echo "❌ docker-compose.yml не найден"
    exit 1
fi

read -p "Вы уверены что хотите остановить контейнеры? (y/n): " -n 1 -r
echo

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🛑 Остановка контейнеров..."
    docker-compose down
    
    echo ""
    echo "✅ Контейнеры остановлены"
else
    echo "❌ Отменено"
fi
