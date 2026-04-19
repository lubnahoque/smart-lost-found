const db = require('./config/db');

async function updateSchema() {
    try {
        console.log("Checking for 'points' column in users...");
        const [columns] = await db.query('SHOW COLUMNS FROM users LIKE "points"');
        if (columns.length === 0) {
            console.log("Adding 'points' column to users...");
            await db.query('ALTER TABLE users ADD COLUMN points INT DEFAULT 0');
        } else {
            console.log("'points' column already exists.");
        }

        console.log("Creating 'iot_events' table if not exists...");
        await db.query(`
            CREATE TABLE IF NOT EXISTS iot_events (
                id INT AUTO_INCREMENT PRIMARY KEY,
                item_id INT,
                kiosk_id VARCHAR(50),
                event_type VARCHAR(50),
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                raw_data TEXT
            )
        `);

        console.log("Schema update complete.");
        process.exit(0);
    } catch (err) {
        console.error("Database update failed:", err.message);
        process.exit(1);
    }
}

updateSchema();
