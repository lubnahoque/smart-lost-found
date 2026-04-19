const db = require('../config/db');
const axios = require('axios');
const path = require('path');
const notificationService = require('../services/notificationService');
const ledgerService = require('../services/ledgerService');
const gamificationController = require('./gamificationController');

exports.getMatchSuggestions = async (req, res) => {
    try {
        const { lostItemId } = req.params;
        
        // 1. Get Lost Item details
        const [lostItems] = await db.query('SELECT * FROM items WHERE id = ? AND type = "lost"', [lostItemId]);
        if (lostItems.length === 0) return res.status(404).json({ error: 'Lost item not found' });
        const lostItem = lostItems[0]; 

        // 2. Get all Active and Pending Found items
        const [foundItems] = await db.query(
            'SELECT items.*, categories.name as category_name FROM items LEFT JOIN categories ON items.category_id = categories.id WHERE type = "found" AND (status = "active" OR status = "pending")'
        );

        if (foundItems.length === 0) return res.json([]);

        // 3. AI Matching (only if photo exists)
        let suggestions = foundItems.map(fi => ({
            ...fi,
            similarity_score: (fi.category_id === lostItems[0].category_id) ? 30 : 0 // Base score for category match
        }));

        if (lostItems[0].photo_url) {
            try {
                const targetPaths = foundItems
                    .filter(fi => fi.photo_url)
                    .map(fi => ({
                        item_id: fi.id,
                        path: path.join(__dirname, '..', fi.photo_url)
                    }));

                if (targetPaths.length > 0) {
                    const aiResponse = await axios.post('http://127.0.0.1:5000/api/match', {
                        image_path: path.join(__dirname, '..', lostItems[0].photo_url),
                        target_paths: targetPaths
                    });

                    if (aiResponse.data.status === 'success') {
                        const aiMatches = aiResponse.data.matches;
                        // Merge scores
                        suggestions = suggestions.map(s => {
                            const aiMatch = aiMatches.find(m => m.item_id === s.id);
                            if (aiMatch) {
                                return { ...s, similarity_score: Math.max(s.similarity_score, aiMatch.similarity_score) };
                            }
                            return s;
                        });
                    }
                }
            } catch (aiErr) {
                console.error("AI Suggestions error:", aiErr.message);
                // Non-blocking, return basic suggestions anyway
            }
        }

        // Sort by score
        suggestions.sort((a, b) => b.similarity_score - a.similarity_score);
        res.json(suggestions);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getPendingUsers = async (req, res) => {
    try {
        // Now fetching ALL roles (student, teacher, staff) that are Pending
        const [users] = await db.query('SELECT id, name, email, role, created_at FROM users WHERE status = "Pending"');
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.approveUser = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('UPDATE users SET status = "Approved" WHERE id = ?', [id]);
        
        // Notify user
        const [userRows] = await db.query('SELECT name, email FROM users WHERE id = ?', [id]);
        if (userRows.length > 0) {
            await notificationService.sendNotification(
                id, 
                `Congratulations ${userRows[0].name}! Your account has been approved by the admin.`,
                'success',
                { to: userRows[0].email, subject: "Account Approved - Smart Lost & Found" }
            );
        }
        res.json({ message: 'User approved successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.blockUser = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('UPDATE users SET status = "Blocked" WHERE id = ?', [id]);
        res.json({ message: 'User account has been blocked' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.rejectUser = async (req, res) => {
    try {
        const { id } = req.params;
        // Rejecting a user usually means deleting their pending application
        await db.query('DELETE FROM users WHERE id = ? AND status IN ("Pending", "Blocked")', [id]);
        res.json({ message: 'User application rejected and removed' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getPendingItems = async (req, res) => {
    try {
        const [items] = await db.query('SELECT items.*, users.name as user_name FROM items JOIN users ON items.user_id = users.id WHERE status = "pending"');
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.approveItem = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('UPDATE items SET status = "active" WHERE id = ?', [id]);
        
        // Notify owner
        const [itemRows] = await db.query('SELECT items.title, users.id as userId, users.email FROM items JOIN users ON items.user_id = users.id WHERE items.id = ?', [id]);
        if (itemRows.length > 0) {
            await notificationService.sendNotification(
                itemRows[0].userId,
                `Your reported item '${itemRows[0].title}' has been approved and is now public!`,
                'info',
                { to: itemRows[0].email, subject: "Item Approved - Smart Lost & Found" }
            );
        }
        res.json({ message: 'Item approved and made public' });
    } catch (err) {
        console.error("Verification error:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.resolveMatch = async (req, res) => {
    try {
        const { lostItemId, foundItemId } = req.body;
        console.log(`Starting match resolution for Lost: ${lostItemId}, Found: ${foundItemId}`);
        
        // 1. Fetch owners first to ensure they exist before modifying status
        const [lostItemRows] = await db.query('SELECT items.title, users.id as userId, users.email, users.name FROM items JOIN users ON items.user_id = users.id WHERE items.id = ?', [lostItemId]);
        const [foundItemRows] = await db.query('SELECT items.title, users.id as userId, users.email, users.name FROM items JOIN users ON items.user_id = users.id WHERE items.id = ?', [foundItemId]);

        if (lostItemRows.length === 0 || foundItemRows.length === 0) {
            console.error("Match error: Item not found in database");
            return res.status(404).json({ error: 'One or both items not found or owner missing' });
        }

        const lostItem = lostItemRows[0];
        const foundItem = foundItemRows[0];

        // 2. Mark both items as resolved
        await db.query('UPDATE items SET status = "resolved" WHERE id IN (?, ?)', [lostItemId, foundItemId]);
        console.log("Database status updated to resolved");

        // 3. Send notifications via service
        const lostMsg = `Official match confirmed for your item '${lostItem.title}'. Visit the Lost & Found office.`;
        const foundMsg = `Match confirmed for your found item '${foundItem.title}'. Follow office instructions.`;

        await notificationService.sendNotification(
            lostItem.userId, lostMsg, 'success', 
            { to: lostItem.email, subject: "Match Found! - Smart Lost & Found" }
        );
        
        await notificationService.sendNotification(
            foundItem.userId, foundMsg, 'info', 
            { to: foundItem.email, subject: "Item Match Update - Smart Lost & Found" }
        );

        // --- NEW IT FEATURES ---
        // 1. Award Points for finding and returning
        await gamificationController.awardPoints(foundItemRows[0].userId || 0, 50); // Found owner gets 50 points
        
        // 2. Record to Blockchain Ledger
        ledgerService.addBlock({
            type: 'MATCH_RESOLVED',
            lost_item: lostItem.title,
            found_item: foundItem.title,
            admin_id: req.user.id,
            timestamp: new Date().toISOString()
        });

        res.json({ message: 'Match resolved, points awarded, and official notifications sent!' });

    } catch (err) {
        console.error("Critical Match Resolution Error:", err);
        res.status(500).json({ error: "Server error during match resolution: " + err.message });
    }
};

exports.getAnalytics = async (req, res) => {
    try {
        const [lostCount] = await db.query('SELECT COUNT(*) as count FROM items WHERE type = "lost"');
        const [foundCount] = await db.query('SELECT COUNT(*) as count FROM items WHERE type = "found"');
        const [resolvedCount] = await db.query('SELECT COUNT(*) as count FROM items WHERE status = "resolved"');
        const [totalCount] = await db.query('SELECT COUNT(*) as count FROM items');

        const successRate = totalCount[0].count > 0 
            ? ((resolvedCount[0].count / totalCount[0].count) * 100).toFixed(1) 
            : 0;

        res.json({
            lost: lostCount[0].count,
            found: foundCount[0].count,
            resolved: resolvedCount[0].count,
            successRate: successRate
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getLedger = (req, res) => {
    try {
        const chain = ledgerService.getChain();
        res.json(chain);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
