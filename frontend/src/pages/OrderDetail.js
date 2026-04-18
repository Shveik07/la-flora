import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <Layout>
      <Box sx={{ p: 2 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Заказ #{id}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Детальная информация о заказе (в разработке)
        </Typography>
        <Button variant="contained" onClick={() => navigate('/orders')}>
          Назад к заказам
        </Button>
      </Box>
    </Layout>
  );
}
