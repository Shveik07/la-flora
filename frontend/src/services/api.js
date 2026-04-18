import axios from 'axios';

// Используем относительный путь, так как nginx настроен как прокси для /api/
// Это работает и в Docker (через nginx proxy), и в локальной разработке (через proxy)
const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Интерцептор для добавления токена
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('laflora_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Интерцептор для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('laflora_token');
      localStorage.removeItem('laflora_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
