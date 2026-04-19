const db = require('./config/db');
async function checkUsers() {
    try {
        const [rows] = await db.query('SELECT name, email, role FROM users');
        console.log(JSON.stringify(rows, null, 2));
        process.exit(0);
    } catch (err) {
        process.exit(1);
    }
}
checkUsers();
