const express = require('express');
const { getMatches, createMatch, updateMatch, deleteMatch } = require('../controllers/matchController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getMatches); // Public route
router.post('/', protect, createMatch); // Admin only
router.put('/:id', protect, updateMatch); // Admin only
router.delete('/:id', protect, deleteMatch); // Admin only

module.exports = router;
