const db = require('../config/db');

exports.createClaim = async (req, res) => {
    try {
        const { item_id, proof_description } = req.body;
        const claimer_id = req.user.id;

        await db.query(
            'INSERT INTO claim_requests (item_id, claimer_id, proof_description) VALUES (?, ?, ?)',
            [item_id, claimer_id, proof_description]
        );

        // Notify admin (simplification: any admin or specific role)
        const [adminUsers] = await db.query('SELECT id FROM users WHERE role = "admin"');
        for (const admin of adminUsers) {
            await db.query(
                'INSERT INTO notifications (user_id, message) VALUES (?, ?)',
                [admin.id, `New claim request submitted for item ID ${item_id}`]
            );
        }

        res.status(201).json({ message: 'Claim request submitted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getAllClaims = async (req, res) => {
    try {
        const [claims] = await db.query(`
            SELECT c.*, i.title as item_title, u.name as claimer_name, u.email as claimer_email 
            FROM claim_requests c 
            JOIN items i ON c.item_id = i.id 
            JOIN users u ON c.claimer_id = u.id
        `);
        res.json(claims);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.updateClaimStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // 'approved' or 'rejected'
        
        await db.query('UPDATE claim_requests SET status = ? WHERE id = ?', [status, id]);

        const [claimInfo] = await db.query('SELECT claimer_id, item_id FROM claim_requests WHERE id = ?', [id]);
        if (claimInfo.length > 0) {
            const { claimer_id, item_id } = claimInfo[0];
            const message = `Your claim for item ID ${item_id} has been ${status}.`;
            await db.query('INSERT INTO notifications (user_id, message) VALUES (?, ?)', [claimer_id, message]);
            
            // If approved, update item status to claimed
            if (status === 'approved') {
                await db.query('UPDATE items SET status = "claimed" WHERE id = ?', [item_id]);
                
                // Notify the owner
                const [itemInfo] = await db.query('SELECT user_id, title FROM items WHERE id = ?', [item_id]);
                if (itemInfo.length > 0) {
                     await db.query('INSERT INTO notifications (user_id, message) VALUES (?, ?)', [itemInfo[0].user_id, `Your item '${itemInfo[0].title}' has been successfully claimed.`]);
                }
            }
        }

        res.json({ message: `Claim ${status}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
