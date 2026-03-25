const pool = require('../config/db');

const getCaptains = async (req, res) => {
    try {
        const [captains] = await pool.query('SELECT * FROM captains ORDER BY id DESC');
        res.json(captains);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const createCaptain = async (req, res) => {
    const { name, phone, email } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO captains (name, phone, email) VALUES (?, ?, ?)',
            [name, phone, email]
        );
        res.status(201).json({ id: result.insertId, name, phone, email });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const updateCaptain = async (req, res) => {
    const { id } = req.params;
    const { name, phone, email } = req.body;
    try {
        await pool.query(
            'UPDATE captains SET name = ?, phone = ?, email = ? WHERE id = ?',
            [name, phone, email, id]
        );
        res.json({ message: 'Captain updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const deleteCaptain = async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM captains WHERE id = ?', [id]);
        res.json({ message: 'Captain deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getCaptains, createCaptain, updateCaptain, deleteCaptain };
