const express = require('express');
const { getTeams, createTeam, updateTeam, deleteTeam } = require('../controllers/teamController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getTeams); // Public route
router.post('/', protect, createTeam); // Admin only
router.put('/:id', protect, updateTeam); // Admin only
router.delete('/:id', protect, deleteTeam); // Admin only

module.exports = router;
