const { Client, Order, sequelize } = require('../models/associations');
const { Op } = require('sequelize');

// Получить всех клиентов
exports.getAll = async (req, res, next) => {
  try {
    const { gender, search, phone, minOrders, limit = 100 } = req.query;
    
    const where = {};
    
    if (gender) where.gender = gender;
    if (phone) where.phone = { [Op.iLike]: `%${phone}%` };
    if (minOrders) where.totalOrders = { [Op.gte]: parseInt(minOrders) };
    
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const clients = await Client.findAll({
      where,
      include: [{
        model: Order,
        as: 'orders',
        limit: 5,
        order: [['createdAt', 'DESC']]
      }],
      order: [['totalOrders', 'DESC'], ['name', 'ASC']],
      limit: parseInt(limit)
    });

    res.json({ clients });
  } catch (error) {
    next(error);
  }
};

// Получить клиента по ID
exports.getById = async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id, {
      include: [{
        model: Order,
        as: 'orders',
        order: [['createdAt', 'DESC']]
      }]
    });

    if (!client) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }

    res.json({ client });
  } catch (error) {
    next(error);
  }
};

// Создать клиента
exports.create = async (req, res, next) => {
  try {
    const { name, phone, gender, email, birthday, notes, source } = req.body;

    // Проверяем существует ли клиент с таким телефоном
    let client = await Client.findOne({ where: { phone } });

    if (client) {
      return res.status(400).json({ error: 'Клиент с таким телефоном уже существует' });
    }

    client = await Client.create({
      name,
      phone,
      gender: gender || 'not_specified',
      email,
      birthday,
      notes,
      source: source || 'walk-in'
    });

    res.status(201).json({ client });
  } catch (error) {
    next(error);
  }
};

// Обновить клиента
exports.update = async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id);
    
    if (!client) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }

    const { name, phone, gender, email, birthday, notes, isBlacklisted } = req.body;

    if (name) client.name = name;
    if (phone) client.phone = phone;
    if (gender) client.gender = gender;
    if (email) client.email = email;
    if (birthday) client.birthday = birthday;
    if (notes) client.notes = notes;
    if (isBlacklisted !== undefined) client.isBlacklisted = isBlacklisted;

    await client.save();

    res.json({ client });
  } catch (error) {
    next(error);
  }
};

// Удалить клиента
exports.delete = async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id);
    
    if (!client) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }

    // Проверяем есть ли заказы
    const orderCount = await Client.countOrders({ where: { clientId: client.id } });
    
    if (orderCount > 0) {
      return res.status(400).json({ error: 'Нельзя удалить клиента с существующими заказами' });
    }

    await client.destroy();

    res.json({ message: 'Клиент удален' });
  } catch (error) {
    next(error);
  }
};

// Получить клиентов для рассылки
exports.getMailingList = async (req, res, next) => {
  try {
    const { gender, minOrders, minSpent, hasBirthday } = req.query;
    
    const where = {
      isBlacklisted: false
    };
    
    if (gender) where.gender = gender;
    if (minOrders) where.totalOrders = { [Op.gte]: parseInt(minOrders) };
    if (minSpent) where.totalSpent = { [Op.gte]: parseFloat(minSpent) };
    
    if (hasBirthday === 'true') {
      const today = new Date();
      const currentMonth = today.getMonth() + 1;
      const currentDay = today.getDate();
      
      // Ищем клиентов с днем рождения в ближайшие 7 дней
      const clients = await Client.findAll({ where });
      
      const birthdayClients = clients.filter(client => {
        if (!client.birthday) return false;
        const bday = new Date(client.birthday);
        const bdayMonth = bday.getMonth() + 1;
        const bdayDay = bday.getDate();
        
        // Упрощенная логика - день рождения в текущем месяце
        return bdayMonth === currentMonth && bdayDay >= currentDay && bdayDay <= currentDay + 7;
      });
      
      return res.json({ clients: birthdayClients, count: birthdayClients.length });
    }

    const clients = await Client.findAll({ where });

    res.json({ clients, count: clients.length });
  } catch (error) {
    next(error);
  }
};

// Добавить в черный список
exports.blacklist = async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id);
    
    if (!client) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }

    client.isBlacklisted = true;
    await client.save();

    res.json({ client });
  } catch (error) {
    next(error);
  }
};

// Удалить из черного списка
exports.unblacklist = async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id);
    
    if (!client) {
      return res.status(404).json({ error: 'Клиент не найден' });
    }

    client.isBlacklisted = false;
    await client.save();

    res.json({ client });
  } catch (error) {
    next(error);
  }
};

// Получить статистику по клиентам
exports.getStats = async (req, res, next) => {
  try {
    const clients = await Client.findAll();

    const stats = {
      total: clients.length,
      byGender: {
        male: clients.filter(c => c.gender === 'male').length,
        female: clients.filter(c => c.gender === 'female').length,
        not_specified: clients.filter(c => c.gender === 'not_specified').length
      },
      blacklisted: clients.filter(c => c.isBlacklisted).length,
      totalRevenue: clients.reduce((sum, c) => sum + parseFloat(c.totalSpent), 0),
      averageOrders: clients.reduce((sum, c) => sum + c.totalOrders, 0) / clients.length || 0
    };

    res.json({ stats });
  } catch (error) {
    next(error);
  }
};

// Найти или создать клиента по телефону (для быстрых заказов)
exports.findOrCreateByPhone = async (req, res, next) => {
  try {
    const { phone, name } = req.body;

    let client = await Client.findOne({ where: { phone } });

    if (!client) {
      client = await Client.create({
        name: name || 'Новый клиент',
        phone,
        gender: 'not_specified'
      });
    }

    res.json({ client, isNew: !client.createdAt || client.createdAt === client.updatedAt });
  } catch (error) {
    next(error);
  }
};
