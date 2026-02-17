require('dotenv').config();

const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT;

// --- View engine + static ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// --- Middleware ---
app.use(morgan('dev'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 } // 1 hour
}));

// --- Routes: import router fra routes/proxy.js ---
// routes/proxy.js bruger process.env.API_BASE_URL (eller fallback)
const proxyRouter = require('./routes/proxy');
app.use('/', proxyRouter);

// --- Simple health check ---
app.get('/health', (req, res) => res.json({ status: 'ok', port: PORT, api: process.env.API_BASE_URL }));

// --- Start server ---
app.listen(PORT, () => {
    console.log(`Frontend (EJS) kører på http://localhost:${PORT}`);
    console.log(`API base: ${process.env.API_BASE_URL}`);
});