const db = require('../backend/config/db');

async function checkUsersSchema() {
    try {
        const [rows] = await db.query('DESCRIBE users');
        console.log("Users Table Definition:");
        console.table(rows);
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkUsersSchema();
