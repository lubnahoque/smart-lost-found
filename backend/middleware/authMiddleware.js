const jwt = require('jsonwebtoken');

exports.authMiddleware = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied. No token provided.' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
        req.user = decoded;

        // Ensure user is Approved by admin
        if (req.user.status && req.user.status !== 'Approved') {
            return res.status(403).json({ error: `Your account is ${req.user.status}. Please wait for admin approval.` });
        }

        next();
    } catch (ex) {
        res.status(400).json({ error: 'Invalid token.' });
    }
};

exports.roleMiddleware = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Access forbidden. Insufficient permissions.' });
        }
        next();
    };
};
