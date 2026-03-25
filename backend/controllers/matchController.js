const pool = require('../config/db');

// Get all matches
const getMatches = async (req, res) => {
    try {
        const [matches] = await pool.query(`
            SELECT m.*, 
                   t1.team_name as team1_name, 
                   t2.team_name as team2_name 
            FROM matches m
            JOIN teams t1 ON m.team1_id = t1.id
            JOIN teams t2 ON m.team2_id = t2.id
            ORDER BY m.match_date ASC, m.match_time ASC
        `);
        res.json(matches);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Create a match
const createMatch = async (req, res) => {
    const { team1_id, team2_id, venue, match_date, match_time, status } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO matches (team1_id, team2_id, venue, match_date, match_time, status) VALUES (?, ?, ?, ?, ?, ?)',
            [team1_id, team2_id, venue, match_date || null, match_time || null, status || 'Upcoming']
        );
        res.status(201).json({ id: result.insertId, team1_id, team2_id, venue, match_date, match_time, status });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Update a match (score, status, details)
const updateMatch = async (req, res) => {
    const { id } = req.params;
    const { venue, match_date, match_time, score_team1, score_team2, status } = req.body;
    try {
        await pool.query(
            `UPDATE matches 
             SET venue = COALESCE(?, venue), 
                 match_date = COALESCE(?, match_date), 
                 match_time = COALESCE(?, match_time), 
                 score_team1 = COALESCE(?, score_team1), 
                 score_team2 = COALESCE(?, score_team2), 
                 status = COALESCE(?, status)
             WHERE id = ?`,
            [venue, match_date, match_time, score_team1, score_team2, status, id]
        );
        res.json({ message: 'Match updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete a match
const deleteMatch = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM matches WHERE id = ?', [id]);
        res.json({ message: 'Match deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getMatches, createMatch, updateMatch, deleteMatch };
