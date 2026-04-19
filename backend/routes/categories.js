const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const categoryController = require('../controllers/categoryController');

router.get('/', categoryController.getAll);
router.post('/', authMiddleware, roleMiddleware(['admin']), categoryController.create);

module.exports = router;
