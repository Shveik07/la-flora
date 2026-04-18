import { ruRU as muiRuRU } from '@mui/material/locale';
import { ruRU as coreRuRU } from '@mui/core/locale';

export const calendarLocale = {
  ...coreRuRU,
  buttons: {
    today: 'Сегодня',
    dayGridMonth: 'Месяц',
    timeGridWeek: 'Неделя',
    timeGridDay: 'День',
    listMonth: 'Список'
  },
  weekText: 'Нед',
  allDayText: 'Весь день',
  moreLinkText: function(n) {
    return '+ ещё ' + n;
  },
  noEventsText: 'Нет событий'
};
