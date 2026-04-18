import api from './api';

export const productsService = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  getLowStock: () => api.get('/products/low-stock')
};

export const warehouseService = {
  getStock: (params) => api.get('/warehouse/stock', { params }),
  getStockSummary: () => api.get('/warehouse/stock/summary'),
  getMovements: (params) => api.get('/warehouse/movements', { params }),
  addStock: (data) => api.post('/warehouse/add', data),
  removeStock: (data) => api.post('/warehouse/remove', data)
};

export const bouquetsService = {
  getAll: (params) => api.get('/bouquets', { params }),
  getShowcase: () => api.get('/bouquets/showcase'),
  getById: (id) => api.get(`/bouquets/${id}`),
  create: (data) => api.post('/bouquets', data),
  update: (id, data) => api.put(`/bouquets/${id}`, data),
  delete: (id) => api.delete(`/bouquets/${id}`),
  incrementSales: (id) => api.post(`/bouquets/${id}/sales`)
};

export const recipesService = {
  getRecipe: (bouquetId) => api.get(`/recipes/bouquet/${bouquetId}`),
  addComponent: (data) => api.post('/recipes/component', data),
  updateComponent: (id, data) => api.put(`/recipes/${id}`, data),
  removeComponent: (id) => api.delete(`/recipes/${id}`),
  calculateCost: (components) => api.post('/recipes/calculate', { components })
};

export const ordersService = {
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, data) => api.put(`/orders/${id}/status`, data),
  updatePayment: (id, data) => api.put(`/orders/${id}/payment`, data),
  assignFlorist: (id, data) => api.put(`/orders/${id}/assign`, data),
  delete: (id) => api.delete(`/orders/${id}`),
  getStats: (params) => api.get('/orders/stats', { params })
};

export const calendarService = {
  getEvents: (params) => api.get('/calendar/events', { params }),
  getUpcomingOrders: () => api.get('/calendar/events/upcoming'),
  getEventsForOrder: (orderId) => api.get(`/calendar/events/order/${orderId}`),
  getFloristSchedule: (params) => api.get('/calendar/florists/schedule', { params }),
  createEvent: (data) => api.post('/calendar/events', data),
  createFloristShift: (data) => api.post('/calendar/florists/shift', data),
  updateEvent: (id, data) => api.put(`/calendar/events/${id}`, data),
  deleteEvent: (id) => api.delete(`/calendar/events/${id}`)
};

export const clientsService = {
  getAll: (params) => api.get('/clients', { params }),
  getById: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`),
  getMailingList: (params) => api.get('/clients/mailing-list', { params }),
  blacklist: (id) => api.post(`/clients/${id}/blacklist`),
  unblacklist: (id) => api.post(`/clients/${id}/unblacklist`),
  getStats: () => api.get('/clients/stats'),
  findOrCreateByPhone: (data) => api.post('/clients/find-or-create', data)
};

export const notificationsService = {
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`)
};
