const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

exports.register = async (req, res) => {
    try {
        const { name, email, password, role, roll_number } = req.body;
        
        // Ensure university emails end with @metropolitan.edu.bd for all non-admin roles
        const allowedDomain = '@metropolitan.edu.bd';
        if (role !== 'admin' && !email.endsWith(allowedDomain)) {
            return res.status(400).json({ error: `Official university accounts must use ${allowedDomain} email` });
        }

        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ error: 'Email already exists' });

        const hashedPassword = await bcrypt.hash(password, 10);
        
        // All users start as Pending
        await db.query('INSERT INTO users (name, roll_number, email, password, role, status) VALUES (?, ?, ?, ?, ?, "Pending")', [name, roll_number || null, email, hashedPassword, role || 'student']);
        
        res.status(201).json({ message: 'User registered successfully. Your account is waiting for admin approval.', pending: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        
        if (users.length === 0) return res.status(400).json({ error: 'Invalid credentials' });
        
        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

        if (user.status === 'Pending') {
            return res.status(403).json({ error: 'Your account is waiting for admin approval' });
        }
        
        if (user.status === 'Blocked') {
            return res.status(403).json({ error: 'Your account has been blocked by an admin' });
        }

        if (user.status !== 'Approved') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role, status: user.status }, 
            process.env.JWT_SECRET || 'secretkey', 
            { expiresIn: '2h' }
        );
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
