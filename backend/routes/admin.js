const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController');

router.get('/pending-users', authMiddleware, roleMiddleware(['admin']), adminController.getPendingUsers);
router.put('/approve-user/:id', authMiddleware, roleMiddleware(['admin']), adminController.approveUser);
router.put('/block-user/:id', authMiddleware, roleMiddleware(['admin']), adminController.blockUser);
router.delete('/reject-user/:id', authMiddleware, roleMiddleware(['admin']), adminController.rejectUser);

router.get('/pending-items', authMiddleware, adminController.getPendingItems);
router.put('/approve-item/:id', authMiddleware, roleMiddleware(['admin']), adminController.approveItem);
router.post('/resolve-match', authMiddleware, roleMiddleware(['admin']), adminController.resolveMatch);
router.get('/match-suggestions/:lostItemId', authMiddleware, adminController.getMatchSuggestions);
router.get('/analytics', authMiddleware, roleMiddleware(['admin']), adminController.getAnalytics);
router.get('/ledger', authMiddleware, roleMiddleware(['admin']), adminController.getLedger);

module.exports = router;
