// routes/proxy.js
const express = require('express');
const axios = require('axios');

const router = express.Router();

// Læs API base fra miljøvariabler (loaded i server.js)
const API_BASE = process.env.API_BASE_URL || 'http://192.168.10.40:4000';

// Enkel auth-middleware (tjekker om token i session)
function requireAuth(req, res, next) {
    if (req.session && req.session.token) return next();
    res.redirect('/login');
}

// Root -> redirect til overview hvis logget ind, ellers login
router.get('/', (req, res) => {
    //if (req.session && req.session.token) return res.redirect('/overview');
    res.redirect('/login');
});

// Login-form (GET)
router.get('/login', (req, res) => {
    res.render('login', { error: null });
});

// Login (POST) - proxier til API login endpoint
router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const response = await axios.post(`${API_BASE}/api/login`, { username, password }, { timeout: 5000 });

        const data = response.data;
        if (data && data.token) {
            // Gem token + bruger i session
            req.session.token = data.token;
            req.session.user = data.user || { username };
            return res.redirect('/overview');
        } else {
            return res.render('login', { error: 'Uventet svar fra API' });
        }
    } catch (err) {
        console.error('Login error:', err.message || err);
        const msg = err.response && err.response.data && err.response.data.message
            ? err.response.data.message
            : 'Kunne ikke logge ind — tjek API og netværk';
        return res.render('login', { error: msg });
    }
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy(() => res.redirect('/login'));
});

// Overview (protected) - henter data server-side fra API
router.get('/overview', requireAuth, async (req, res) => {
    try {
        const response = await axios.get(`${API_BASE}/api/overview`, {
            headers: { Authorization: `Bearer ${req.session.token}` },
            timeout: 5000
        });

        res.render('overview', { user: req.session.user, data: response.data });
    } catch (err) {
        console.error('Overview error:', err.message || err);
        res.render('overview', { user: req.session.user, data: null, error: 'Kunne ikke hente oversigt fra API' });
    }
});

module.exports = router;
