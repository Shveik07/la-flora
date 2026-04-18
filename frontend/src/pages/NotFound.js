import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <Layout>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          textAlign: 'center'
        }}
      >
        <Typography variant="h1" sx={{ fontSize: 120, fontWeight: 600, color: '#E91E63' }}>
          404
        </Typography>
        <Typography variant="h5" sx={{ mb: 2 }}>
          Страница не найдена
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Страница, которую вы ищете, не существует
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/')}
        >
          На главную
        </Button>
      </Box>
    </Layout>
  );
}
