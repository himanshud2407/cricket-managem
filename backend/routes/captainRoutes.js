const express = require('express');
const { getCaptains, createCaptain, updateCaptain, deleteCaptain } = require('../controllers/captainController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getCaptains); // Public route
router.post('/', protect, createCaptain); // Admin only
router.put('/:id', protect, updateCaptain); // Admin only
router.delete('/:id', protect, deleteCaptain); // Admin only

module.exports = router;
