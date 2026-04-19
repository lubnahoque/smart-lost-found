const db = require('../backend/config/db');

async function checkSchema() {
    try {
        const [rows] = await db.query('DESCRIBE items');
        const statusCol = rows.find(r => r.Field === 'status');
        console.log("Status Column Definition:");
        console.log(statusCol);
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkSchema();
