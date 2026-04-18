# Backend Dockerfile
FROM node:18-alpine

WORKDIR /app

# Копируем package файлы
COPY package*.json ./

# Устанавливаем зависимости
RUN npm install --production

# Копируем исходный код
COPY . .

# Создаем директорию для загрузок
RUN mkdir -p uploads

# Пробрасываем порт
EXPOSE 3001

# Команда запуска
CMD ["npm", "start"]
