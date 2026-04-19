const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/authMiddleware');
const itemController = require('../controllers/itemController');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = './uploads/';
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

router.get('/', authMiddleware, itemController.getAllItems);
router.get('/search', authMiddleware, itemController.getAllItems);
router.post('/', authMiddleware, upload.single('photo'), itemController.createItem);
router.get('/:id', itemController.getItemById);

module.exports = router;
