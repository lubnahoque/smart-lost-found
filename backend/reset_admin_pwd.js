const db = require('./config/db');
const email = 'admin@metropolitan.edu.bd';
const newHash = '$2b$10$sXKa6XMYeWOZFR0m44UBj.LfbcvRZFKQ.BNJPKkqR7.AeTR44YunO';

async function updateOrCreateAdmin() {
    try {
        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length === 0) {
            await db.query('INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)', ['System Admin', email, newHash, 'admin', 'Approved']);
            console.log('Admin account created successfully.');
        } else {
            await db.query('UPDATE users SET password = ?, status = ? WHERE email = ?', [newHash, 'Approved', email]);
            console.log('Admin password updated successfully.');
        }
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

updateOrCreateAdmin();
