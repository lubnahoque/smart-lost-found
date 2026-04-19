const db = require('../backend/config/db');

async function checkItems() {
    try {
        const [rows] = await db.query('SELECT id, title, type, status FROM items');
        console.log("Items in Database:");
        console.table(rows);
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkItems();
