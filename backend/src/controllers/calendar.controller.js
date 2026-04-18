const { CalendarEvent, Order, Client, User, sequelize } = require('../models/associations');
const { Op } = require('sequelize');

// Получить события календаря
exports.getEvents = async (req, res, next) => {
  try {
    const { startDate, endDate, type, floristId } = req.query;
    
    const where = {};
    
    if (type) where.type = type;
    if (floristId) where.floristId = floristId;
    
    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) where.startDate[Op.gte] = startDate;
      if (endDate) where.startDate[Op.lte] = endDate;
    }

    const events = await CalendarEvent.findAll({
      where,
      include: [
        { model: Order, as: 'order', attributes: ['id', 'orderNumber', 'status'] },
        { model: Client, as: 'client', attributes: ['id', 'name', 'phone'] },
        { model: User, as: 'florist', attributes: ['id', 'name'] }
      ],
      order: [['startDate', 'ASC']]
    });

    // Форматируем для календаря
    const formattedEvents = events.map(event => ({
      id: event.id,
      title: event.title,
      start: event.startDate,
      end: event.endDate,
      allDay: event.allDay,
      type: event.type,
      color: event.color,
      description: event.description,
      orderId: event.orderId,
      clientId: event.clientId,
      floristId: event.floristId,
      isReminderSent: event.isReminderSent,
      extendedProps: {
        order: event.order,
        client: event.client,
        florist: event.florist
      }
    }));

    res.json({ events: formattedEvents });
  } catch (error) {
    next(error);
  }
};

// Создать событие
exports.createEvent = async (req, res, next) => {
  try {
    const {
      title,
      type,
      startDate,
      endDate,
      allDay,
      orderId,
      clientId,
      floristId,
      description,
      color
    } = req.body;

    const event = await CalendarEvent.create({
      title,
      type,
      startDate,
      endDate,
      allDay: allDay || false,
      orderId,
      clientId,
      floristId,
      description,
      color,
      isReminderSent: false
    });

    const fullEvent = await CalendarEvent.findByPk(event.id, {
      include: [
        { model: Order, as: 'order' },
        { model: Client, as: 'client' },
        { model: User, as: 'florist' }
      ]
    });

    res.status(201).json({ event: fullEvent });
  } catch (error) {
    next(error);
  }
};

// Обновить событие
exports.updateEvent = async (req, res, next) => {
  try {
    const event = await CalendarEvent.findByPk(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }

    const {
      title,
      startDate,
      endDate,
      allDay,
      description,
      color,
      isReminderSent
    } = req.body;

    if (title) event.title = title;
    if (startDate) event.startDate = startDate;
    if (endDate) event.endDate = endDate;
    if (allDay !== undefined) event.allDay = allDay;
    if (description) event.description = description;
    if (color) event.color = color;
    if (isReminderSent !== undefined) event.isReminderSent = isReminderSent;

    await event.save();

    const updatedEvent = await CalendarEvent.findByPk(event.id, {
      include: [
        { model: Order, as: 'order' },
        { model: Client, as: 'client' },
        { model: User, as: 'florist' }
      ]
    });

    res.json({ event: updatedEvent });
  } catch (error) {
    next(error);
  }
};

// Удалить событие
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await CalendarEvent.findByPk(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Событие не найдено' });
    }

    await event.destroy();

    res.json({ message: 'Событие удалено' });
  } catch (error) {
    next(error);
  }
};

// Получить события для конкретного заказа
exports.getEventsForOrder = async (req, res, next) => {
  try {
    const events = await CalendarEvent.findAll({
      where: { orderId: req.params.orderId },
      include: [
        { model: Order, as: 'order' },
        { model: Client, as: 'client' },
        { model: User, as: 'florist' }
      ],
      order: [['startDate', 'ASC']]
    });

    res.json({ events });
  } catch (error) {
    next(error);
  }
};

// Получить график работы флористов
exports.getFloristSchedule = async (req, res, next) => {
  try {
    const { startDate, endDate, floristId } = req.query;
    
    const where = {
      type: 'florist_schedule'
    };
    
    if (floristId) where.floristId = floristId;
    
    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) where.startDate[Op.gte] = startDate;
      if (endDate) where.startDate[Op.lte] = endDate;
    }

    const events = await CalendarEvent.findAll({
      where,
      include: [
        { model: User, as: 'florist', attributes: ['id', 'name'] }
      ],
      order: [['startDate', 'ASC']]
    });

    res.json({ events });
  } catch (error) {
    next(error);
  }
};

// Создать смену флориста
exports.createFloristShift = async (req, res, next) => {
  try {
    const { floristId, startDate, endDate, description } = req.body;

    const event = await CalendarEvent.create({
      title: `Смена: ${floristId}`,
      type: 'florist_schedule',
      startDate,
      endDate,
      allDay: true,
      floristId,
      description,
      color: '#2196F3',
      isReminderSent: true
    });

    res.status(201).json({ event });
  } catch (error) {
    next(error);
  }
};

// Получить предстоящие предзаказы
exports.getUpcomingOrders = async (req, res, next) => {
  try {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const events = await CalendarEvent.findAll({
      where: {
        type: 'order',
        startDate: {
          [Op.between]: [now, tomorrow]
        },
        isReminderSent: false
      },
      include: [
        { model: Order, as: 'order' },
        { model: Client, as: 'client' }
      ]
    });

    res.json({ events, count: events.length });
  } catch (error) {
    next(error);
  }
};
