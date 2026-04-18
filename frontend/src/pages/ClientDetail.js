import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <Layout>
      <Box sx={{ p: 2 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Клиент #{id}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Детальная информация о клиенте (в разработке)
        </Typography>
        <Button variant="contained" onClick={() => navigate('/clients')}>
          Назад к клиентам
        </Button>
      </Box>
    </Layout>
  );
}
