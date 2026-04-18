import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab
} from '@mui/material';
import { Add as AddIcon, LocalFlorist as BouquetIcon } from '@mui/icons-material';
import Layout from '../components/common/Layout';
import { bouquetsService } from '../services/services';
import { useNavigate } from 'react-router-dom';

export default function Showcase() {
  const navigate = useNavigate();
  const [bouquets, setBouquets] = useState([]);
  const [selectedBouquet, setSelectedBouquet] = useState(null);

  useEffect(() => {
    loadBouquets();
  }, []);

  const loadBouquets = async () => {
    try {
      const response = await bouquetsService.getShowcase();
      setBouquets(response.data.bouquets || []);
    } catch (error) {
      console.error('Ошибка загрузки букетов:', error);
    }
  };

  const handleBouquetClick = (bouquet) => {
    setSelectedBouquet(bouquet);
  };

  const handleCloseDialog = () => {
    setSelectedBouquet(null);
  };

  return (
    <Layout>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          Витрина букетов
        </Typography>
        <Typography color="text.secondary">
          Готовые букеты с фото и составом
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {bouquets.map((bouquet) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={bouquet.id}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                '&:hover': { transform: 'translateY(-4px)' }
              }}
              onClick={() => handleBouquetClick(bouquet)}
            >
              {bouquet.photos?.[0] ? (
                <CardMedia
                  component="img"
                  height="200"
                  image={bouquet.photos[0]}
                  alt={bouquet.name}
                />
              ) : (
                <Box
                  sx={{
                    height: 200,
                    bgcolor: '#F8BBD9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <BouquetIcon sx={{ fontSize: 80, color: '#E91E63' }} />
                </Box>
              )}
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" sx={{ mb: 1 }}>
                  {bouquet.name}
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                  {bouquet.description?.substring(0, 80) || 'Без описания'}
                  {bouquet.description?.length > 80 ? '...' : ''}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
                    {bouquet.sellingPrice} ₽
                  </Typography>
                  <Chip
                    label={`${bouquet.sales || 0} продано`}
                    size="small"
                    color="success"
                  />
                </Box>
              </CardContent>
              <CardActions>
                <Button size="small" onClick={(e) => {
                  e.stopPropagation();
                  handleBouquetClick(bouquet);
                }}>
                  Подробнее
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {bouquets.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <BouquetIcon sx={{ fontSize: 80, color: '#E91E63', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Витрина пуста
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Добавьте букеты в разделе "Букеты"
          </Typography>
        </Box>
      )}

      {/* Диалог просмотра букета */}
      <Dialog
        open={!!selectedBouquet}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        {selectedBouquet && (
          <>
            <DialogTitle>{selectedBouquet.name}</DialogTitle>
            <DialogContent>
              {selectedBouquet.photos?.[0] && (
                <Box
                  component="img"
                  src={selectedBouquet.photos[0]}
                  alt={selectedBouquet.name}
                  sx={{ width: '100%', maxHeight: 400, objectFit: 'cover', mb: 2, borderRadius: 2 }}
                />
              )}
              
              <Typography variant="body1" sx={{ mb: 2 }}>
                {selectedBouquet.description || 'Описание отсутствует'}
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Состав букета:
                </Typography>
                {selectedBouquet.recipeItems?.map((item, index) => (
                  <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography variant="body2">
                      {item.product?.name || 'Товар'} × {item.quantity}
                    </Typography>
                  </Box>
                ))}
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 2 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Себестоимость: {selectedBouquet.purchasePrice} ₽
                  </Typography>
                  <Typography variant="h5" color="primary" sx={{ fontWeight: 600 }}>
                    {selectedBouquet.sellingPrice} ₽
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => {
                    handleCloseDialog();
                    navigate('/orders/new', { state: { bouquetId: selectedBouquet.id } });
                  }}
                >
                  Продать
                </Button>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>Закрыть</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Layout>
  );
}
