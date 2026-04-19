const db = require('./config/db');
async function checkMatch(lostId, foundId) {
    try {
        const [lostItem] = await db.query('SELECT items.*, users.email, users.role FROM items LEFT JOIN users ON items.user_id = users.id WHERE items.id = ?', [lostId]);
        const [foundItem] = await db.query('SELECT items.*, users.email, users.role FROM items LEFT JOIN users ON items.user_id = users.id WHERE items.id = ?', [foundId]);
        
        console.log('Lost Item Owner Info:', JSON.stringify(lostItem, null, 2));
        console.log('Found Item Owner Info:', JSON.stringify(foundItem, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
checkMatch(2, 3);
