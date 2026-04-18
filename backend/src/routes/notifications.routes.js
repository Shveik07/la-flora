const express = require('express');
const router = express.Router();
const { Notification } = require('../models/associations');
const { authMiddleware } = require('../middleware/auth.middleware');
const { Op } = require('sequelize');

router.use(authMiddleware);

// Получить уведомления пользователя
router.get('/', async (req, res, next) => {
  try {
    const { unreadOnly, limit = 50 } = req.query;
    
    const where = { userId: req.user.userId };
    
    if (unreadOnly === 'true') {
      where.isRead = false;
    }

    const notifications = await Notification.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    res.json({ notifications });
  } catch (error) {
    next(error);
  }
});

// Пометить как прочитанное
router.put('/:id/read', async (req, res, next) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    
    if (!notification) {
      return res.status(404).json({ error: 'Уведомление не найдено' });
    }

    notification.isRead = true;
    await notification.save();

    res.json({ notification });
  } catch (error) {
    next(error);
  }
});

// Пометить все как прочитанные
router.put('/read-all', async (req, res, next) => {
  try {
    await Notification.update(
      { isRead: true },
      { where: { userId: req.user.userId, isRead: false } }
    );

    res.json({ message: 'Все уведомления прочитаны' });
  } catch (error) {
    next(error);
  }
});

// Удалить уведомление
router.delete('/:id', async (req, res, next) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    
    if (!notification) {
      return res.status(404).json({ error: 'Уведомление не найдено' });
    }

    await notification.destroy();

    res.json({ message: 'Уведомление удалено' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
