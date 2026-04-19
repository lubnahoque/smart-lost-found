const db = require('../config/db');
const axios = require('axios');
const path = require('path');
const notificationService = require('../services/notificationService');
const gamificationController = require('./gamificationController');

exports.createItem = async (req, res) => {
    try {
        const { title, description, category_id, type, location, latitude, longitude } = req.body;
        const user_id = req.user.id;
        const photo_url = req.file ? `/uploads/${req.file.filename}` : null;
        const date_lost_found = new Date();

        const [result] = await db.query(
            'INSERT INTO items (user_id, title, description, category_id, type, location, photo_url, date_lost_found, status, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [user_id, title, description, category_id, type, location, photo_url, date_lost_found, 'pending', latitude || null, longitude || null]
        );

        const newItemId = result.insertId;

        // Award points for reporting
        await gamificationController.awardPoints(user_id, 10);

        // Trigger Advanced AI Matcher (ResNet50 + TF-IDF)
        try {
            const targetType = type === 'lost' ? 'found' : 'lost';
            const [targets] = await db.query(
                'SELECT id, title, description, photo_url FROM items WHERE type = ? AND status = "active"', 
                [targetType]
            );

            if (targets.length > 0) {
                const targetItems = targets.map(t => ({
                    id: t.id,
                    title: t.title,
                    description: t.description,
                    photo_url: t.photo_url ? path.join(__dirname, '..', t.photo_url) : null
                }));

                const aiResponse = await axios.post('http://127.0.0.1:5000/api/match', {
                    image_path: photo_url ? path.join(__dirname, '..', photo_url) : null,
                    title: title,
                    description: description,
                    target_items: targetItems
                });

                if (aiResponse.data.status === 'success') {
                    const matches = aiResponse.data.matches;
                    for (const match of matches) {
                        if (match.similarity_score > 70) { // Threshold
                            // Notify current user
                            await notificationService.sendNotification(
                                user_id, 
                                `AI found a Potential Match (${match.similarity_score}%) for your item '${title}'!`,
                                'success'
                            );

                            // Notify target owner
                            const [matchedRows] = await db.query('SELECT user_id, title FROM items WHERE id = ?', [match.item_id]);
                            if (matchedRows.length > 0) {
                                await notificationService.sendNotification(
                                    matchedRows[0].user_id,
                                    `A potential match (${match.similarity_score}%) has been found for your item '${matchedRows[0].title}'!`,
                                    'info'
                                );
                            }
                        }
                    }
                }
            }
        } catch (aiErr) {
            console.error("AI service error:", aiErr.message);
        }

        res.status(201).json({ message: 'Item created successfully', itemId: newItemId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getAllItems = async (req, res) => {
    try {
        const { keyword, category, type, startDate, endDate, latitude, longitude, radius } = req.query;
        let query = `
            SELECT items.*, categories.name as category_name, users.name as user_name 
            ${latitude && longitude ? `, (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * cos(radians(longitude) - radians(?)) + sin(radians(?)) * sin(radians(latitude)))) AS distance` : ''}
            FROM items 
            LEFT JOIN categories ON items.category_id = categories.id 
            LEFT JOIN users ON items.user_id = users.id
        `;
        let params = [];
        if (latitude && longitude) params.push(latitude, longitude, latitude);
        
        let whereClauses = [];

        // 1. RBAC (Role-Based Access Control)
        // Non-admin users can ONLY view active (approved) items.
        if (!req.user || req.user.role !== 'admin') {
            whereClauses.push("(items.status = 'active' OR items.status = 'approved')");
        }

        let searchQuery = keyword;
        let pType = type;
        let searchLocation = null;

        // 2. Natural Language Processing (NLP) keyword extraction
        if (searchQuery) {
            const lower = searchQuery.toLowerCase();
            
            // Extract Type
            if (!pType) {
                if (lower.includes('lost')) pType = 'lost';
                if (lower.includes('found')) pType = 'found';
            }

            // Extract Location
            const locMatch = lower.match(/(?:near|in|at)\s+([a-z0-9\s]+)/i);
            if (locMatch && locMatch[1]) {
                searchLocation = locMatch[1].trim();
                searchQuery = searchQuery.replace(new RegExp(locMatch[0], 'i'), '').trim();
            }

            // Clean keywords
            searchQuery = searchQuery.replace(/\blost\b|\bfound\b/gi, '').trim();
            
            if (searchQuery) {
                whereClauses.push("(items.title LIKE ? OR items.description LIKE ?)");
                params.push(`%${searchQuery}%`, `%${searchQuery}%`);
            }
        }

        if (searchLocation) {
            whereClauses.push("items.location LIKE ?");
            params.push(`%${searchLocation}%`);
        }

        if (category) {
            whereClauses.push("items.category_id = ?");
            params.push(category);
        }
        if (pType) {
            whereClauses.push("items.type = ?");
            params.push(pType);
        }
        if (startDate && endDate) {
            whereClauses.push("items.date_lost_found BETWEEN ? AND ?");
            params.push(startDate, endDate);
        }

        if (whereClauses.length > 0) {
            query += " WHERE " + whereClauses.join(" AND ");
        }

        // Proximity filter
        if (latitude && longitude && radius) {
            query += ` HAVING distance < ?`;
            params.push(radius);
        }

        console.log("Search Query:", query);

        // Sorting
        const sort = req.query.sort;
        if (sort === 'oldest') {
            query += " ORDER BY items.created_at ASC";
        } else if (sort === 'closest' && latitude && longitude) {
            query += " ORDER BY distance ASC";
        } else {
            query += " ORDER BY items.created_at DESC";
        }

        const [items] = await db.query(query, params);
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getItemById = async (req, res) => {
    try {
        const [items] = await db.query('SELECT * FROM items WHERE id = ?', [req.params.id]);
        if (items.length === 0) return res.status(404).json({ error: 'Item not found' });
        res.json(items[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
