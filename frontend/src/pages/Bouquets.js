import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Chip
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Bouquet as BouquetIcon } from '@mui/icons-material';
import Layout from '../components/common/Layout';
import { bouquetsService, productsService } from '../services/services';

export default function Bouquets() {
  const [bouquets, setBouquets] = useState([]);
  const [products, setProducts] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedBouquet, setSelectedBouquet] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    sellingPrice: '',
    isShowcase: false,
    recipeItems: []
  });
  const [recipeComponent, setRecipeComponent] = useState({
    productId: '',
    quantity: 1
  });

  useEffect(() => {
    loadBouquets();
    loadProducts();
  }, []);

  const loadBouquets = async () => {
    try {
      const response = await bouquetsService.getAll();
      setBouquets(response.data.bouquets || []);
    } catch (error) {
      console.error('Ошибка загрузки букетов:', error);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await productsService.getAll();
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Ошибка загрузки товаров:', error);
    }
  };

  const handleOpenDialog = (bouquet = null) => {
    if (bouquet) {
      setSelectedBouquet(bouquet);
      setFormData({
        name: bouquet.name || '',
        description: bouquet.description || '',
        sellingPrice: bouquet.sellingPrice || '',
        isShowcase: bouquet.isShowcase || false,
        recipeItems: bouquet.recipeItems || []
      });
    } else {
      setSelectedBouquet(null);
      setFormData({
        name: '',
        description: '',
        sellingPrice: '',
        isShowcase: false,
        recipeItems: []
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedBouquet(null);
  };

  const handleAddComponent = () => {
    if (recipeComponent.productId) {
      const product = products.find(p => p.id === parseInt(recipeComponent.productId));
      setFormData({
        ...formData,
        recipeItems: [
          ...formData.recipeItems,
          {
            productId: parseInt(recipeComponent.productId),
            quantity: parseInt(recipeComponent.quantity),
            name: product?.name,
            purchasePrice: product?.purchasePrice
          }
        ]
      });
      setRecipeComponent({ productId: '', quantity: 1 });
    }
  };

  const handleRemoveComponent = (index) => {
    setFormData({
      ...formData,
      recipeItems: formData.recipeItems.filter((_, i) => i !== index)
    });
  };

  const calculatePurchasePrice = () => {
    return formData.recipeItems.reduce((sum, item) => {
      return sum + (parseFloat(item.purchasePrice || 0) * item.quantity);
    }, 0);
  };

  const handleSubmit = async () => {
    try {
      const data = {
        ...formData,
        purchasePrice: calculatePurchasePrice()
      };
      
      if (selectedBouquet) {
        await bouquetsService.update(selectedBouquet.id, data);
      } else {
        await bouquetsService.create(data);
      }
      handleCloseDialog();
      loadBouquets();
    } catch (error) {
      console.error('Ошибка сохранения:', error);
    }
  };

  return (
    <Layout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Букеты и рецепты
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Создать букет
        </Button>
      </Box>

      <Grid container spacing={3}>
        {bouquets.map((bouquet) => (
          <Grid item xs={12} sm={6} md={4} key={bouquet.id}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="h6">{bouquet.name}</Typography>
                  <IconButton size="small" onClick={() => handleOpenDialog(bouquet)}>
                    <EditIcon />
                  </IconButton>
                </Box>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                  {bouquet.recipeItems?.length || 0} компонентов
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Закупка: {bouquet.purchasePrice} ₽
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Продажа: {bouquet.sellingPrice} ₽
                  </Typography>
                </Box>
                <Box sx={{ mt: 1 }}>
                  {bouquet.isShowcase && (
                    <Chip label="Витрина" size="small" color="success" />
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {selectedBouquet ? 'Редактировать букет' : 'Новый букет'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Название букета"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Описание"
            multiline
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            margin="normal"
          />
          
          <Typography variant="subtitle1" sx={{ mt: 3, mb: 2 }}>
            Рецепт букета (состав):
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <TextField
              select
              label="Компонент"
              value={recipeComponent.productId}
              onChange={(e) => setRecipeComponent({ ...recipeComponent, productId: e.target.value })}
              fullWidth
            >
              {products.map((product) => (
                <MenuItem key={product.id} value={product.id}>
                  {product.name} ({product.purchasePrice} ₽/{product.unit})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Кол-во"
              type="number"
              value={recipeComponent.quantity}
              onChange={(e) => setRecipeComponent({ ...recipeComponent, quantity: e.target.value })}
              sx={{ width: 100 }}
            />
            <Button variant="outlined" onClick={handleAddComponent} sx={{ mt: 1 }}>
              Добавить
            </Button>
          </Box>

          {formData.recipeItems.map((item, index) => (
            <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, p: 1, bgcolor: '#f5f5f5', borderRadius: 1 }}>
              <Typography variant="body2">
                {item.name} × {item.quantity} = {(item.purchasePrice * item.quantity).toFixed(2)} ₽
              </Typography>
              <IconButton size="small" onClick={() => handleRemoveComponent(index)}>
                <DeleteIcon />
              </IconButton>
            </Box>
          ))}

          <Box sx={{ mt: 2, p: 2, bgcolor: '#E3F2FD', borderRadius: 1 }}>
            <Typography variant="subtitle2">
              Себестоимость: {calculatePurchasePrice().toFixed(2)} ₽
            </Typography>
            <Typography variant="subtitle2">
              Рекомендуемая цена: {(calculatePurchasePrice() * 2).toFixed(2)} ₽
            </Typography>
          </Box>

          <TextField
            fullWidth
            label="Цена продажи"
            type="number"
            value={formData.sellingPrice}
            onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
            margin="normal"
            required
          />
          
          <TextField
            fullWidth
            select
            label="Показывать в витрине"
            value={formData.isShowcase ? 'true' : 'false'}
            onChange={(e) => setFormData({ ...formData, isShowcase: e.target.value === 'true' })}
            margin="normal"
          >
            <MenuItem value="true">Да</MenuItem>
            <MenuItem value="false">Нет</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Отмена</Button>
          <Button onClick={handleSubmit} variant="contained">
            {selectedBouquet ? 'Сохранить' : 'Создать'}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
