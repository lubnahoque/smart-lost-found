const express = require('express');
const router = express.Router();
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const claimController = require('../controllers/claimController');

router.post('/', authMiddleware, claimController.createClaim);
router.get('/', authMiddleware, roleMiddleware(['admin']), claimController.getAllClaims);
router.put('/:id/status', authMiddleware, roleMiddleware(['admin']), claimController.updateClaimStatus);

module.exports = router;
