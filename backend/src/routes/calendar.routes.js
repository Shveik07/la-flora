const express = require('express');
const router = express.Router();
const calendarController = require('../controllers/calendar.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

router.use(authMiddleware);

router.get('/events', calendarController.getEvents);
router.get('/events/upcoming', calendarController.getUpcomingOrders);
router.get('/events/order/:orderId', calendarController.getEventsForOrder);
router.get('/florists/schedule', calendarController.getFloristSchedule);
router.post('/events', calendarController.createEvent);
router.post('/florists/shift', calendarController.createFloristShift);
router.put('/events/:id', calendarController.updateEvent);
router.delete('/events/:id', calendarController.deleteEvent);

module.exports = router;
