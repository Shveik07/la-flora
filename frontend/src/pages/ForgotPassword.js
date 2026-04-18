import React, { useState } from 'react';
import {
  Container,
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import { Email as EmailIcon, Lock as LockIcon, CheckCircle as CheckCircleIcon } from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { clearError } from '../store/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const steps = ['Email', 'Код подтверждения', 'Новый пароль'];

export default function ForgotPassword() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error } = useAppSelector(state => state.auth);

  const [activeStep, setActiveStep] = useState(0);
  const [localError, setLocalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [sentCode, setSentCode] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    code: '',
    newPassword: '',
    confirmPassword: ''
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) dispatch(clearError());
    if (localError) setLocalError('');
  };

  const handleSendCode = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post('/auth/forgot-password', { email: formData.email });
      
      if (response.data.success) {
        setSentCode(response.data.code); // В реальном приложении код отправляется на email
        setActiveStep(1);
        setSuccessMessage('Код подтверждения отправлен на ваш email');
      }
    } catch (err) {
      setLocalError(err.response?.data?.error || 'Ошибка отправки кода');
    }
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    
    if (formData.code !== sentCode) {
      setLocalError('Неверный код подтверждения');
      return;
    }

    setActiveStep(2);
    setSuccessMessage('Код подтверждён');
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      setLocalError('Пароли не совпадают');
      return;
    }
    
    if (formData.newPassword.length < 6) {
      setLocalError('Пароль должен содержать минимум 6 символов');
      return;
    }

    try {
      const response = await api.post('/auth/reset-password', {
        email: formData.email,
        code: formData.code,
        newPassword: formData.newPassword
      });
      
      if (response.data.success) {
        setActiveStep(3);
        setSuccessMessage('Пароль успешно изменён');
      }
    } catch (err) {
      setLocalError(err.response?.data?.error || 'Ошибка сброса пароля');
    }
  };

  const handleResendCode = async () => {
    try {
      const response = await api.post('/auth/forgot-password', { email: formData.email });
      setSentCode(response.data.code);
      setSuccessMessage('Код отправлен повторно');
    } catch (err) {
      setLocalError('Ошибка повторной отправки');
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #E91E63 0%, #F06292 100%)'
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={3}
          sx={{
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}
        >
          <Typography variant="h3" sx={{ mb: 1 }}>
            🔐
          </Typography>
          <Typography variant="h4" sx={{ mb: 1, fontWeight: 600 }}>
            Восстановление пароля
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Следуйте инструкциям для сброса пароля
          </Typography>

          <Stepper activeStep={activeStep} sx={{ width: '100%', mb: 4 }}>
            <Step>
              <StepLabel icon={<EmailIcon />}>Email</StepLabel>
            </Step>
            <Step>
              <StepLabel icon={<LockIcon />}>Код</StepLabel>
            </Step>
            <Step>
              <StepLabel icon={<CheckCircleIcon />}>Пароль</StepLabel>
            </Step>
          </Stepper>

          {(error || localError) && (
            <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
              {localError || error}
            </Alert>
          )}

          {successMessage && (
            <Alert severity="success" sx={{ width: '100%', mb: 2 }}>
              {successMessage}
            </Alert>
          )}

          {activeStep === 0 && (
            <Box component="form" onSubmit={handleSendCode} sx={{ width: '100%' }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Введите email, указанный при регистрации
              </Typography>
              
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                margin="normal"
                required
                autoComplete="email"
                autoFocus
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ mt: 3, mb: 2 }}
              >
                {loading ? 'Отправка...' : 'Отправить код'}
              </Button>

              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary">
                  Вспомнили пароль?{' '}
                  <Link 
                    component="button" 
                    type="button"
                    onClick={() => navigate('/login')}
                    underline="hover"
                  >
                    Войти
                  </Link>
                </Typography>
              </Box>
            </Box>
          )}

          {activeStep === 1 && (
            <Box component="form" onSubmit={handleVerifyCode} sx={{ width: '100%' }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Код отправлен на {formData.email}
                <br />
                <Typography variant="caption" color="primary">
                  (Тестовый код: {sentCode})
                </Typography>
              </Typography>
              
              <TextField
                fullWidth
                label="Код подтверждения"
                name="code"
                type="text"
                value={formData.code}
                onChange={handleInputChange}
                margin="normal"
                required
                autoFocus
              />

              <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <Button
                  type="button"
                  variant="outlined"
                  onClick={handleResendCode}
                  sx={{ flex: 1 }}
                >
                  Отправить повторно
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  sx={{ flex: 1 }}
                >
                  Подтвердить
                </Button>
              </Box>
            </Box>
          )}

          {activeStep === 2 && (
            <Box component="form" onSubmit={handleResetPassword} sx={{ width: '100%' }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Придумайте новый пароль
              </Typography>
              
              <TextField
                fullWidth
                label="Новый пароль"
                name="newPassword"
                type="password"
                value={formData.newPassword}
                onChange={handleInputChange}
                margin="normal"
                required
                autoComplete="new-password"
                autoFocus
              />
              
              <TextField
                fullWidth
                label="Подтвердите пароль"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                margin="normal"
                required
                autoComplete="new-password"
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                sx={{ mt: 3, mb: 2 }}
              >
                Сбросить пароль
              </Button>
            </Box>
          )}

          {activeStep === 3 && (
            <Box sx={{ textAlign: 'center', width: '100%' }}>
              <CheckCircleIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
              <Typography variant="h5" sx={{ mb: 2 }}>
                Пароль успешно изменён!
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Теперь вы можете войти с новым паролем
              </Typography>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={() => navigate('/login')}
                sx={{ mt: 2 }}
              >
                Войти
              </Button>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
}
