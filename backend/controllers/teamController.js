const pool = require('../config/db');

// Get all teams (Join with users for captain name)
const getTeams = async (req, res) => {
    try {
        const [teams] = await pool.query(`
            SELECT t.id, t.team_name, t.created_at, u.id as captain_id, u.full_name as captain_name 
            FROM teams t 
            LEFT JOIN users u ON t.captain_id = u.id
            ORDER BY t.created_at DESC
        `);
        res.json(teams);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create a team
const createTeam = async (req, res) => {
    const { team_name, captain_id } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO teams (team_name, captain_id) VALUES (?, ?)',
            [team_name, captain_id || null]
        );
        res.status(201).json({ id: result.insertId, team_name, captain_id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update a team
const updateTeam = async (req, res) => {
    const { id } = req.params;
    const { team_name, captain_id } = req.body;
    try {
        await pool.query(
            'UPDATE teams SET team_name = ?, captain_id = ? WHERE id = ?',
            [team_name, captain_id || null, id]
        );
        res.json({ message: 'Team updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete a team
const deleteTeam = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM teams WHERE id = ?', [id]);
        res.json({ message: 'Team deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getTeams, createTeam, updateTeam, deleteTeam };
