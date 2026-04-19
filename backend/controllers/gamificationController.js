const db = require('../config/db');

exports.getLeaderboard = async (req, res) => {
    try {
        const [users] = await db.query(`
            SELECT id, name, role, points 
            FROM users 
            WHERE status = 'Approved' 
            ORDER BY points DESC 
            LIMIT 10
        `);
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.awardPoints = async (userId, amount) => {
    try {
        await db.query('UPDATE users SET points = points + ? WHERE id = ?', [amount, userId]);
    } catch (err) {
        console.error("Failed to award points:", err.message);
    }
};
