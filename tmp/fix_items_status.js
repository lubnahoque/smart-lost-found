const db = require('../backend/config/db');

async function fixDB() {
    try {
        console.log("Fixing items table status enum...");
        await db.query(`ALTER TABLE items MODIFY COLUMN status ENUM('pending', 'active', 'claimed', 'resolved') DEFAULT 'pending'`);
        
        console.log("Updating records with empty status to 'active'...");
        const [result] = await db.query(`UPDATE items SET status = 'active' WHERE status = '' OR status IS NULL`);
        console.log(`Updated ${result.affectedRows} records.`);
        
        console.log("Database fixed successfully!");
        process.exit();
    } catch (err) {
        console.error("Database fix failed:", err);
        process.exit(1);
    }
}

fixDB();
