const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const register = async (req, res) => {
    const { fullName, email, password, teamName } = req.body;

    try {
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        const [userResult] = await pool.query(
            'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
            [fullName, email, hashedPassword, 'user']
        );
        const userId = userResult.insertId;

        // Create team if provided
        if (teamName) {
            await pool.query(
                'INSERT INTO teams (team_name, captain_id) VALUES (?, ?)',
                [teamName, userId]
            );
        }

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error(error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email or Team Name already exists' });
        }
        res.status(500).json({ message: 'Server error' });
    }
};

const getUserStats = async (req, res) => {
    const userId = req.admin.id;

    try {
        // Find the team of this user
        const [teams] = await pool.query('SELECT * FROM teams WHERE captain_id = ?', [userId]);
        
        if (teams.length === 0) {
            return res.json({ 
                hasTeam: false,
                matchesPlayed: 0,
                totalRuns: 0,
                wins: 0,
                losses: 0
            });
        }

        const team = teams[0];
        const teamId = team.id;

        // Get match stats
        const [matches] = await pool.query(`
            SELECT * FROM matches 
            WHERE team1_id = ? OR team2_id = ?
        `, [teamId, teamId]);

        let matchesPlayed = matches.length;
        let totalRuns = 0;
        let wins = 0;
        let losses = 0;

        matches.forEach(m => {
            if (m.status === 'Completed') {
                const isTeam1 = (m.team1_id === teamId);
                const teamScore = isTeam1 ? m.score_team1 : m.score_team2;
                const opponentScore = isTeam1 ? m.score_team2 : m.score_team1;
                
                totalRuns += teamScore;
                if (teamScore > opponentScore) wins++;
                else if (teamScore < opponentScore) losses++;
            } else if (m.status === 'Live') {
                const isTeam1 = (m.team1_id === teamId);
                totalRuns += (isTeam1 ? m.score_team1 : m.score_team2);
            }
        });

        res.json({
            hasTeam: true,
            teamName: team.team_name,
            matchesPlayed,
            totalRuns,
            wins,
            losses
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'super_secret_key_123', {
            expiresIn: '1d',
        });

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                fullName: user.full_name
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const logout = (req, res) => {
    res.json({ message: 'Logged out successfully' });
};

module.exports = { register, login, logout, getUserStats };
