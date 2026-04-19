const db = require('../config/db');
const nodemailer = require('nodemailer');

// Setup NodeMailer (Simulation with Ethereal for now)
let transporter = null;

const getTransporter = async () => {
    if (transporter) return transporter;
    
    // For production, use real SMTP settings from .env
    if (process.env.SMTP_HOST) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    } else {
        // Simulation mode
        let testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });
        console.log('Notification Simulation: Use Ethereal Email');
    }
    return transporter;
};

exports.sendNotification = async (userId, message, type = 'info', emailData = null) => {
    try {
        // 1. In-App Notification
        await db.query(
            'INSERT INTO notifications (user_id, message, is_read) VALUES (?, ?, FALSE)',
            [userId, message]
        );

        // 2. Email Notification (if emailData provided)
        if (emailData && emailData.to) {
            const transport = await getTransporter();
            const info = await transport.sendMail({
                from: '"Smart Lost & Found" <notifications@metropolitan.edu.bd>',
                to: emailData.to,
                subject: emailData.subject || "Smart Lost & Found Update",
                text: message,
                html: `<div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                        <h2 style="color: #6366f1;">Update from Smart Lost & Found</h2>
                        <p>${message}</p>
                        <br/>
                        <p style="color: #999; font-size: 0.8em;">Official University Campus System</p>
                      </div>`
            });
            
            if (!process.env.SMTP_HOST) {
                console.log("Email Preview URL: %s", nodemailer.getTestMessageUrl(info));
            }
        }

        return true;
    } catch (err) {
        console.error("Notification Service Error:", err.message);
        return false;
    }
};
