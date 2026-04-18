const axios = require('axios');

/**
 * WhatsApp Service
 * Интеграция с WhatsApp Business API
 * 
 * Для использования нужно настроить:
 * 1. WhatsApp Business API (https://business.whatsapp.com/)
 * 2. Или использовать сторонний сервис (например, Twilio, Gupshup)
 */

const API_URL = process.env.WHATSAPP_API_URL;
const API_KEY = process.env.WHATSAPP_API_KEY;

// Отправка сообщения
async function sendMessage(phone, message) {
  if (!API_URL || !API_KEY) {
    console.log('⚠️ WhatsApp API не настроен. Сообщение:', message);
    return { sent: false, reason: 'API not configured' };
  }

  try {
    // Форматируем номер телефона
    const formattedPhone = formatPhoneNumber(phone);

    const response = await axios.post(
      `${API_URL}/messages`,
      {
        to: formattedPhone,
        type: 'text',
        text: {
          body: message
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ WhatsApp сообщение отправлено:', formattedPhone);
    return { sent: true, messageId: response.data?.messages?.[0]?.id };
  } catch (error) {
    console.error('❌ Ошибка отправки WhatsApp:', error.response?.data || error.message);
    return { sent: false, error: error.message };
  }
}

// Отправка напоминания о заказе
async function sendOrderReminder(phone, orderNumber, deliveryDate) {
  const date = new Date(deliveryDate).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long'
  });

  const message = `🌸 La Flora - Напоминание о заказе

Ваш заказ #${orderNumber} будет готов ${date}.

Будем рады видеть вас!
С любовью, La Flora 💐`;

  return sendMessage(phone, message);
}

// Отправка поздравления с днем рождения
async function sendBirthdayGreeting(phone, name) {
  const message = `🎂 ${name}, с днем рождения!

Команда La Flora поздравляет вас! 🎉

В честь вашего праздника дарим скидку 15% на любой букет!
Используйте промокод: BDAY15

Действует до конца недели 💐`;

  return sendMessage(phone, message);
}

// Отправка статуса заказа
async function sendOrderStatus(phone, orderNumber, status) {
  const statusMessages = {
    'new': 'принят',
    'confirmed': 'подтвержден',
    'in_progress': 'в работе',
    'assembled': 'собран',
    'ready': 'готов к выдаче',
    'delivered': 'доставлен',
    'cancelled': 'отменен'
  };

  const statusText = statusMessages[status] || status;

  const message = `🌸 La Flora - Статус заказа

Ваш заказ #${orderNumber}: ${statusText}

Спасибо за выбор La Flora! 💐`;

  return sendMessage(phone, message);
}

// Массовая рассылка
async function sendBulkMessage(phones, message) {
  const results = {
    total: phones.length,
    sent: 0,
    failed: 0,
    errors: []
  };

  // Отправляем с задержкой чтобы не превысить лимиты API
  for (const phone of phones) {
    const result = await sendMessage(phone, message);
    
    if (result.sent) {
      results.sent++;
    } else {
      results.failed++;
      results.errors.push({ phone, error: result.error });
    }

    // Задержка между сообщениями (100мс)
    await sleep(100);
  }

  return results;
}

// Форматирование номера телефона
function formatPhoneNumber(phone) {
  // Удаляем все нецифровые символы
  let cleaned = phone.replace(/\D/g, '');
  
  // Если номер начинается с 8, заменяем на 7
  if (cleaned.startsWith('8') && cleaned.length === 11) {
    cleaned = '7' + cleaned.slice(1);
  }
  
  // Добавляем код страны если нужно
  if (cleaned.length === 10) {
    cleaned = '7' + cleaned;
  }
  
  return '+' + cleaned;
}

// Задержка
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Отправка сообщения в Instagram (через Facebook Graph API)
async function sendInstagramMessage(recipientId, message) {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const businessAccountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;

  if (!accessToken || !businessAccountId) {
    console.log('⚠️ Instagram API не настроен');
    return { sent: false, reason: 'API not configured' };
  }

  try {
    const response = await axios.post(
      `https://graph.facebook.com/v18.0/${businessAccountId}/messages`,
      {
        recipient: { id: recipientId },
        message: { text: message },
        messaging_type: 'MESSAGE_TAG'
      },
      {
        params: { access_token: accessToken }
      }
    );

    console.log('✅ Instagram сообщение отправлено:', recipientId);
    return { sent: true, messageId: response.data.message_id };
  } catch (error) {
    console.error('❌ Ошибка отправки Instagram:', error.response?.data || error.message);
    return { sent: false, error: error.message };
  }
}

module.exports = {
  sendMessage,
  sendOrderReminder,
  sendBirthdayGreeting,
  sendOrderStatus,
  sendBulkMessage,
  sendInstagramMessage
};
