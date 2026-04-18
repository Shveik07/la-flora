import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CssBaseline } from '@mui/material';
import { useAppSelector } from './hooks/useRedux';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Warehouse from './pages/Warehouse';
import Showcase from './pages/Showcase';
import Bouquets from './pages/Bouquets';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import Calendar from './pages/Calendar';
import Clients from './pages/Clients';
import ClientDetail from './pages/ClientDetail';
import NotFound from './pages/NotFound';

function App() {
  const { isAuthenticated } = useAppSelector(state => state.auth);

  return (
    <Router>
      <CssBaseline />
      <Routes>
        {/* Публичные маршруты */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/" /> : <Register />}
        />
        <Route
          path="/forgot-password"
          element={isAuthenticated ? <Navigate to="/" /> : <ForgotPassword />}
        />

        {/* Защищенные маршруты */}
        <Route 
          path="/" 
          element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/products" 
          element={isAuthenticated ? <Products /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/warehouse" 
          element={isAuthenticated ? <Warehouse /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/showcase" 
          element={isAuthenticated ? <Showcase /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/bouquets" 
          element={isAuthenticated ? <Bouquets /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/orders" 
          element={isAuthenticated ? <Orders /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/orders/:id" 
          element={isAuthenticated ? <OrderDetail /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/calendar" 
          element={isAuthenticated ? <Calendar /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/clients" 
          element={isAuthenticated ? <Clients /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/clients/:id" 
          element={isAuthenticated ? <ClientDetail /> : <Navigate to="/login" />} 
        />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
