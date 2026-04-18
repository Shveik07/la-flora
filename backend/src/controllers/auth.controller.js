const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models/associations');

// Хранилище кодов восстановления (в памяти, для production используйте Redis)
const resetCodes = new Map();

// Регистрация
exports.register = async (req, res, next) => {
  try {
    const { email, password, name, role, phone } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      role: role || 'florist',
      phone
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

// Вход
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    if (!user.isActive) {
      return res.status(401).json({ error: 'Аккаунт деактивирован' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    });
  } catch (error) {
    next(error);
  }
};

// Получить текущий профиль
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.userId, {
      attributes: ['id', 'email', 'name', 'role', 'phone', 'isActive', 'createdAt']
    });

    res.json({ user });
  } catch (error) {
    next(error);
  }
};

// Обновить профиль
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    
    const user = await User.findByPk(req.user.userId);
    
    if (name) user.name = name;
    if (phone) user.phone = phone;
    
    await user.save();

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone
      }
    });
  } catch (error) {
    next(error);
  }
};

// Получить всех пользователей (для админа)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'email', 'name', 'role', 'phone', 'isActive', 'createdAt']
    });

    res.json({ users });
  } catch (error) {
    next(error);
  }
};

// Запрос на сброс пароля
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Не раскрываем существует ли пользователь
      return res.json({ success: true, message: 'Если пользователь существует, код отправлен на email' });
    }

    // Генерируем 6-значный код
    const code = crypto.randomInt(100000, 999999).toString();
    
    // Сохраняем код с временем истечения (15 минут)
    resetCodes.set(email, {
      code,
      expiresAt: Date.now() + 15 * 60 * 1000
    });

    // В production здесь должна быть отправка email
    console.log(`📧 Код восстановления для ${email}: ${code}`);

    res.json({ 
      success: true, 
      message: 'Код восстановления отправлен на email',
      code // Удаляем в production!
    });
  } catch (error) {
    next(error);
  }
};

// Подтверждение кода и сброс пароля
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body;

    // Проверяем код
    const resetData = resetCodes.get(email);
    if (!resetData) {
      return res.status(400).json({ error: 'Код не найден или истёк' });
    }

    if (resetData.code !== code) {
      return res.status(400).json({ error: 'Неверный код подтверждения' });
    }

    if (Date.now() > resetData.expiresAt) {
      resetCodes.delete(email);
      return res.status(400).json({ error: 'Срок действия кода истёк' });
    }

    // Хэшируем новый пароль
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Обновляем пароль
    const user = await User.findOne({ where: { email } });
    user.password = hashedPassword;
    await user.save();

    // Удаляем код
    resetCodes.delete(email);

    res.json({ success: true, message: 'Пароль успешно изменён' });
  } catch (error) {
    next(error);
  }
};
