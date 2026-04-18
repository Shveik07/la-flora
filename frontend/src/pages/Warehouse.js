import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  MenuItem
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import Layout from '../components/common/Layout';
import { warehouseService, productsService } from '../services/services';

export default function Warehouse() {
  const [stock, setStock] = useState([]);
  const [products, setProducts] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    quantity: '',
    batchNumber: '',
    expiryDate: '',
    location: '',
    reason: 'Поставка'
  });

  useEffect(() => {
    loadStock();
    loadProducts();
  }, []);

  const loadStock = async () => {
    try {
      const response = await warehouseService.getStock();
      setStock(response.data.items || []);
    } catch (error) {
      console.error('Ошибка загрузки склада:', error);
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

  const handleSubmit = async () => {
    try {
      await warehouseService.addStock(formData);
      setOpenDialog(false);
      loadStock();
    } catch (error) {
      console.error('Ошибка добавления:', error);
    }
  };

  return (
    <Layout>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Склад
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
        >
          Приход товаров
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Товар</TableCell>
              <TableCell>Категория</TableCell>
              <TableCell>Количество</TableCell>
              <TableCell>Партия</TableCell>
              <TableCell>Срок годности</TableCell>
              <TableCell>Место</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {stock.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.product?.name || '—'}</TableCell>
                <TableCell>
                  <Chip label={item.product?.category || '—'} size="small" />
                </TableCell>
                <TableCell>{item.quantity} {item.product?.unit || 'шт'}</TableCell>
                <TableCell>{item.batchNumber || '—'}</TableCell>
                <TableCell>
                  {item.expiryDate
                    ? new Date(item.expiryDate).toLocaleDateString('ru-RU')
                    : '—'}
                </TableCell>
                <TableCell>{item.location || '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Приход товаров</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            select
            label="Товар"
            value={formData.productId}
            onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
            margin="normal"
            required
          >
            {products.map((product) => (
              <MenuItem key={product.id} value={product.id}>
                {product.name} ({product.category})
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            label="Количество"
            type="number"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            label="Номер партии"
            value={formData.batchNumber}
            onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Срок годности"
            type="date"
            value={formData.expiryDate}
            onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
            margin="normal"
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            label="Место хранения"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            margin="normal"
            placeholder="Холодильник 1, Полка 2"
          />
          <TextField
            fullWidth
            label="Причина"
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Отмена</Button>
          <Button onClick={handleSubmit} variant="contained">
            Добавить
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
