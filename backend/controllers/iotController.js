const db = require('../config/db');

exports.simulateKioskScan = async (req, res) => {
    try {
        const { itemId, kioskId, eventType } = req.body; // e.g., 'detected', 'moved', 'at_reception'
        
        // Log IoT Event
        const [result] = await db.query(
            'INSERT INTO iot_events (item_id, kiosk_id, event_type, raw_data) VALUES (?, ?, ?, ?)',
            [itemId, kioskId, eventType, JSON.stringify({ device: 'RFID_READER_01', signal_strength: '98%' })]
        );

        // Update item location if it's a kiosk detection
        await db.query('UPDATE items SET location = ? WHERE id = ?', [`Smart Kiosk: ${kioskId}`, itemId]);

        res.status(201).json({ 
            message: 'IoT Event Simulated Successfully', 
            eventId: result.insertId,
            scan_time: new Date().toISOString()
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getIotLogs = async (req, res) => {
    try {
        const [logs] = await db.query(`
            SELECT e.*, i.title as item_title 
            FROM iot_events e 
            JOIN items i ON e.item_id = i.id 
            ORDER BY e.timestamp DESC 
            LIMIT 50
        `);
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
