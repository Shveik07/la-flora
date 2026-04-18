import React, { useEffect, useState } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress
} from '@mui/material';
import {
  ShoppingBag,
  LocalFlorist,
  Inventory,
  People,
  TrendingUp,
  AttachMoney
} from '@mui/icons-material';
import Layout from '../components/common/Layout';
import { ordersService, clientsService, warehouseService } from '../services/services';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, icon, color, onClick }) => (
  <Card 
    sx={{ 
      cursor: onClick ? 'pointer' : 'default',
      transition: 'transform 0.2s',
      '&:hover': onClick ? { transform: 'translateY(-4px)' } : {}
    }}
    onClick={onClick}
  >
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography color="text.secondary" variant="body2" gutterBottom>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 600 }}>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: `${color}20`,
            color: color
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    orders: { total: 0, new: 0, revenue: 0 },
    clients: { total: 0 },
    products: { lowStock: 0, total: 0 }
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [ordersStats, clientsStats, stockSummary] = await Promise.all([
        ordersService.getStats(),
        clientsService.getStats(),
        warehouseService.getStockSummary()
      ]);

      setStats({
        orders: {
          total: ordersStats.data.stats?.total || 0,
          new: ordersStats.data.stats?.byStatus?.new || 0,
          revenue: ordersStats.data.stats?.totalRevenue || 0
        },
        clients: {
          total: clientsStats.data.stats?.total || 0
        },
        products: {
          lowStock: 0,
          total: stockSummary.data?.summary?.length || 0
        }
      });
    } catch (error) {
      console.error('Ошибка загрузки статистики:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
         Dashboard
        </Typography>
        <Typography color="text.secondary">
          Обзор вашего цветочного магазина
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Заказы всего"
            value={stats.orders.total}
            icon={<ShoppingBag />}
            color="#E91E63"
            onClick={() => navigate('/orders')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Новые заказы"
            value={stats.orders.new}
            icon={<LocalFlorist />}
            color="#FF9800"
            onClick={() => navigate('/orders')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Выручка"
            value={`${stats.orders.revenue.toLocaleString()} ₽`}
            icon={<AttachMoney />}
            color="#4CAF50"
            onClick={() => navigate('/orders')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Клиентов"
            value={stats.clients.total}
            icon={<People />}
            color="#2196F3"
            onClick={() => navigate('/clients')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Товаров на складе"
            value={stats.products.total || 0}
            icon={<Inventory />}
            color="#9C27B0"
            onClick={() => navigate('/warehouse')}
          />
        </Grid>
        
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Заканчивается"
            value={stats.products.lowStock}
            icon={<TrendingUp />}
            color="#F44336"
            onClick={() => navigate('/products')}
          />
        </Grid>
      </Grid>

      {/* Быстрые действия */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Быстрые действия
        </Typography>
        <Grid container spacing={2}>
          <Grid item>
            <Box
              sx={{
                p: 2,
                bgcolor: 'primary.main',
                color: 'white',
                borderRadius: 2,
                cursor: 'pointer',
                '&:hover': { bgcolor: 'primary.dark' }
              }}
              onClick={() => navigate('/orders/new')}
            >
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                + Новый заказ
              </Typography>
            </Box>
          </Grid>
          <Grid item>
            <Box
              sx={{
                p: 2,
                bgcolor: 'secondary.main',
                color: 'white',
                borderRadius: 2,
                cursor: 'pointer',
                '&:hover': { bgcolor: 'secondary.dark' }
              }}
              onClick={() => navigate('/products')}
            >
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                + Добавить товар
              </Typography>
            </Box>
          </Grid>
          <Grid item>
            <Box
              sx={{
                p: 2,
                bgcolor: '#FF9800',
                color: 'white',
                borderRadius: 2,
                cursor: 'pointer',
                '&:hover': { bgcolor: '#F57C00' }
              }}
              onClick={() => navigate('/bouquets')}
            >
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                + Создать букет
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Layout>
  );
}
