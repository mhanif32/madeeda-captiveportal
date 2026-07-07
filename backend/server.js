require('dotenv').config();

const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const { exec } = require('child_process'); // Required to execute iptables commands

const app = express();

// =========================================================================
// 1. CORS MIDDLEWARE
// =========================================================================
app.use((req, res, next) => {
    const origin = req.headers.origin;
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// =========================================================================
// 2. DATABASE CONFIGURATION
// =========================================================================
const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'portal_admin',
    password: process.env.DB_PASSWORD || 'h@niF#12',
    waitForConnections: true,
    connectionLimit: 10
};

const portalDb = mysql.createPool({ ...dbConfig, database: 'captive_portal' });
const radiusDb = mysql.createPool({ ...dbConfig, database: 'radius' });

const otpCache = new Map();

// =========================================================================
// 3. API ENDPOINTS
// =========================================================================

// Route to handle OTP request
app.post('/api/portal/request-otp', async (req, res) => {
    const { mobile } = req.body;
    const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
    
    otpCache.set(mobile, { otp: generatedOtp, expiresAt: Date.now() + 300000 });
    
    console.log(`[SMS Gateway] OTP for ${mobile}: ${generatedOtp}`);
    res.status(200).json({ message: "OTP sent." });
});

// Route to verify OTP and Grant Internet Access
app.post('/api/portal/verify-otp', async (req, res) => {
    const { mobile, otp, wlanuserip } = req.body;
    const session = otpCache.get(mobile);

    if (!session || session.otp !== otp) {
        return res.status(400).json({ message: "Invalid or expired OTP." });
    }

    try {
        // 1. Authorize in RADIUS
        await radiusDb.query("DELETE FROM radcheck WHERE username = ?", [mobile]);
        await radiusDb.query("INSERT INTO radcheck (username, attribute, op, value) VALUES (?, 'Cleartext-Password', ':=', ?)", [mobile, mobile]);

        // 2. Whitelist user IP in iptables (The core solution)
        // This command bypasses the redirect for the authenticated IP
        if (wlanuserip) {
            exec(`sudo iptables -t nat -I PREROUTING -s ${wlanuserip} -j ACCEPT`, (err) => {
                if (err) console.error("Whitelist Error:", err);
                else console.log(`✅ Whitelisted IP: ${wlanuserip}`);
            });
        }

        otpCache.delete(mobile);
        return res.json({ success: true, redirectUrl: "https://www.google.com" });

    } catch (error) {
        console.error("Auth Error:", error);
        res.status(500).json({ message: "Authorization failed." });
    }
});

// Fallback to SPA
app.get(/^(?!\/api).*$/, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Portal running on port ${PORT}`));