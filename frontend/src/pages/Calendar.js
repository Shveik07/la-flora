import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem } from '@mui/material';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import ruLocale from '@fullcalendar/core/locales/ru';
import Layout from '../components/common/Layout';
import { calendarService } from '../services/services';
import { ruRU } from '@mui/material/locale';

export default function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    type: 'order',
    startDate: '',
    endDate: '',
    allDay: true,
    description: '',
    color: '#4CAF50'
  });
  const calendarRef = useRef(null);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await calendarService.getEvents();
      setEvents(response.data.events || []);
    } catch (error) {
      console.error('Ошибка загрузки событий:', error);
    }
  };

  const handleDateClick = (info) => {
    setSelectedDate(info.dateStr);
    setFormData({
      ...formData,
      startDate: info.dateStr,
      endDate: info.dateStr
    });
    setOpenDialog(true);
  };

  const handleEventClick = (info) => {
    // Можно открыть детальную информацию о событии
    alert(`Событие: ${info.event.title}\n${info.event.extendedProps.description || ''}`);
  };

  const handleSubmit = async () => {
    try {
      await calendarService.createEvent(formData);
      setOpenDialog(false);
      loadEvents();
    } catch (error) {
      console.error('Ошибка создания события:', error);
    }
  };

  const EVENT_COLORS = {
    order: '#E91E63',
    delivery: '#FF9800',
    supply: '#4CAF50',
    florist_schedule: '#2196F3',
    other: '#9C27B0'
  };

  const calendarEvents = events.map(event => ({
    ...event,
    color: event.color || EVENT_COLORS[event.type]
  }));

  return (
    <Layout>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          Календарь
        </Typography>
        <Typography color="text.secondary">
          Предзаказы, поставки и график работы флористов
        </Typography>
      </Box>

      <Box sx={{
        bgcolor: 'background.paper',
        borderRadius: 2,
        p: 2,
        boxShadow: 1
      }}>
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale={ruLocale}
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay'
          }}
          events={calendarEvents}
          dateClick={handleDateClick}
          eventClick={handleEventClick}
          editable={true}
          selectable={true}
          height="auto"
          eventDisplay="block"
          eventContent={(arg) => (
            <Box sx={{ p: 0.5, fontSize: '0.85rem' }}>
              <Typography variant="body2" sx={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {arg.event.title}
              </Typography>
              {arg.event.extendedProps?.client?.name && (
                <Typography variant="caption" sx={{ display: 'block', opacity: 0.8 }}>
                  {arg.event.extendedProps.client.name}
                </Typography>
              )}
            </Box>
          )}
          allDayText="Весь день"
          buttonText={{
            today: 'Сегодня',
            month: 'Месяц',
            week: 'Неделя',
            day: 'День',
            list: 'Список'
          }}
          noEventsText="Нет событий"
        />
      </Box>

      {/* Диалог создания события */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Добавить событие</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Название"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            margin="normal"
            required
          />
          <TextField
            fullWidth
            select
            label="Тип"
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            margin="normal"
          >
            <MenuItem value="order">Предзаказ</MenuItem>
            <MenuItem value="delivery">Доставка</MenuItem>
            <MenuItem value="supply">Поставка</MenuItem>
            <MenuItem value="florist_schedule">Смена флориста</MenuItem>
            <MenuItem value="other">Другое</MenuItem>
          </TextField>
          <TextField
            fullWidth
            label="Дата начала"
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            margin="normal"
            InputLabelProps={{ shrink: true }}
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
          <TextField
            fullWidth
            select
            label="Цвет"
            value={formData.color}
            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
            margin="normal"
          >
            <MenuItem value="#E91E63">Розовый (Заказ)</MenuItem>
            <MenuItem value="#FF9800">Оранжевый (Доставка)</MenuItem>
            <MenuItem value="#4CAF50">Зеленый (Поставка)</MenuItem>
            <MenuItem value="#2196F3">Синий (Смена)</MenuItem>
            <MenuItem value="#9C27B0">Фиолетовый (Другое)</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Отмена</Button>
          <Button onClick={handleSubmit} variant="contained">
            Создать
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
