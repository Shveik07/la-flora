import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import productsReducer from './slices/productsSlice';
import warehouseReducer from './slices/warehouseSlice';
import bouquetsReducer from './slices/bouquetsSlice';
import ordersReducer from './slices/ordersSlice';
import clientsReducer from './slices/clientsSlice';
import calendarReducer from './slices/calendarSlice';
import notificationsReducer from './slices/notificationsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    warehouse: warehouseReducer,
    bouquets: bouquetsReducer,
    orders: ordersReducer,
    clients: clientsReducer,
    calendar: calendarReducer,
    notifications: notificationsReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});
