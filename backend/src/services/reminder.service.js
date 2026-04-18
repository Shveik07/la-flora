const cron = require('node-cron');
const { CalendarEvent, Order, Client, User, Notification } = require('../models/associations');
const { Op } = require('sequelize');
const whatsappService = require('../services/whatsapp.service');

// Запуск сервиса напоминаний
function start() {
  console.log('🔔 Сервис напоминаний запущен');

  // Проверка каждые 30 минут
  cron.schedule('*/30 * * * *', async () => {
    console.log('📋 Проверка предстоящих событий...');
    await checkUpcomingOrders();
    await checkBirthdays();
  });

  // Ежедневная проверка в 9:00
  cron.schedule('0 9 * * *', async () => {
    console.log('📅 Ежедневная проверка...');
    await checkDailyReminders();
  });
}

// Проверка предзаказов за 24 часа
async function checkUpcomingOrders() {
  try {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const afterTomorrow = new Date(tomorrow.getTime() + 2 * 60 * 60 * 1000); // +2 часа для запаса

    const events = await CalendarEvent.findAll({
      where: {
        type: 'order',
        startDate: {
          [Op.between]: [tomorrow, afterTomorrow]
        },
        isReminderSent: false
      },
      include: [
        { model: Order, as: 'order' },
        { model: Client, as: 'client' }
      ]
    });

    for (const event of events) {
      // Создаем уведомление в системе
      await Notification.create({
        userId: 1, // TODO: назначить ответственного
        type: 'order_reminder',
        title: `Предзаказ на ${formatDate(event.startDate)}`,
        message: `Заказ #${event.order?.orderNumber} для ${event.client?.name || event.order?.customerName}`,
        relatedEntity: 'order',
        relatedEntityId: event.orderId
      });

      // Отправляем WhatsApp напоминание клиенту
      if (event.client?.phone) {
        await whatsappService.sendOrderReminder(
          event.client.phone,
          event.order?.orderNumber,
          event.startDate
        );
      }

      // Помечаем напоминание как отправленное
      event.isReminderSent = true;
      await event.save();

      console.log(`✅ Напоминание отправлено для заказа #${event.order?.orderNumber}`);
    }
  } catch (error) {
    console.error('❌ Ошибка проверки предзаказов:', error);
  }
}

// Проверка дней рождений
async function checkBirthdays() {
  try {
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();

    const clients = await Client.findAll({
      where: {
        isBlacklisted: false
      }
    });

    for (const client of clients) {
      if (!client.birthday) continue;

      const bday = new Date(client.birthday);
      const bdayMonth = bday.getMonth() + 1;
      const bdayDay = bday.getDate();

      // Поздравляем в день рождения
      if (bdayMonth === currentMonth && bdayDay === currentDay) {
        await Notification.create({
          userId: 1,
          type: 'birthday',
          title: `🎂 День рождения: ${client.name}`,
          message: `Сегодня день рождения у клиента ${client.name}!`,
          relatedEntity: 'client',
          relatedEntityId: client.id
        });

        // Отправляем поздравление в WhatsApp
        await whatsappService.sendBirthdayGreeting(client.phone, client.name);

        console.log(`🎉 Поздравление отправлено ${client.name}`);
      }
    }
  } catch (error) {
    console.error('❌ Ошибка проверки дней рождений:', error);
  }
}

// Ежедневные напоминания
async function checkDailyReminders() {
  try {
    const today = new Date();
    const events = await CalendarEvent.findAll({
      where: {
        startDate: {
          [Op.gte]: today,
          [Op.lt]: new Date(today.getTime() + 24 * 60 * 60 * 1000)
        }
      },
      include: [
        { model: Order, as: 'order' },
        { model: User, as: 'florist' }
      ]
    });

    // Напоминание флористам о сменах
    const shifts = events.filter(e => e.type === 'florist_schedule');
    for (const shift of shifts) {
      if (shift.floristId) {
        await Notification.create({
          userId: shift.floristId,
          type: 'order_reminder',
          title: 'Смена сегодня',
          message: `У вас сегодня смена с ${formatTime(shift.startDate)}`,
          relatedEntity: 'calendar',
          relatedEntityId: shift.id
        });
      }
    }
  } catch (error) {
    console.error('❌ Ошибка ежедневных напоминаний:', error);
  }
}

// Форматирование даты
function formatDate(date) {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

// Форматирование времени
function formatTime(date) {
  return new Date(date).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

module.exports = {
  start,
  checkUpcomingOrders,
  checkBirthdays
};
