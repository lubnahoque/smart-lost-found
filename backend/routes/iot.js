const express = require('express');
const router = express.Router();
const iotController = require('../controllers/iotController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');

router.post('/kiosk/scan', authMiddleware, roleMiddleware(['admin']), iotController.simulateKioskScan);
router.get('/logs', authMiddleware, roleMiddleware(['admin']), iotController.getIotLogs);

module.exports = router;
