require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { login, requireAuth } = require('./middleware/auth');
const {
    logSalarySchema,
    loginSchema,
    configSchema,
    defaultConfig,
    validate
} = require('./middleware/validate');

const app = express();
const PORT = process.env.PORT || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

const CSV_FILE = path.join(__dirname, 'data', 'salaries.csv');
const CONFIG_FILE = path.join(__dirname, 'data', 'config.json');

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: '10kb' }));

if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

const csvQueue = [];
let csvWriting = false;

function processCsvQueue() {
    if (csvQueue.length === 0) {
        csvWriting = false;
        return;
    }
    csvWriting = true;
    const line = csvQueue.shift();
    fs.appendFile(CSV_FILE, line, (err) => {
        if (err) console.error('CSV write error:', err);
        processCsvQueue();
    });
}

function enqueueCsvLine(line) {
    csvQueue.push(line);
    if (!csvWriting) {
        setImmediate(processCsvQueue);
    }
}

function readConfig() {
    try {
        if (fs.existsSync(CONFIG_FILE)) {
            const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
            return { ...defaultConfig, ...JSON.parse(raw) };
        }
    } catch (e) {
        console.error('Config read error, using defaults:', e.message);
    }
    return { ...defaultConfig };
}

function writeConfig(config) {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

const logSalaryLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    message: { error: 'Zu viele Anfragen. Bitte warte eine Minute.' }
});

const adminLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    message: { error: 'Zu viele Admin-Anfragen.' }
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

app.post('/api/admin/login', adminLimiter, validate(loginSchema), login);

app.post('/api/log-salary', logSalaryLimiter, validate(logSalarySchema), (req, res) => {
    const { salary, shift, timestamp } = req.validatedBody;
    const csvLine = `${timestamp},${salary},${shift}\n`;

    enqueueCsvLine(csvLine);

    console.log(`Logged: ${salary} EUR, shift=${shift}`);
    res.status(200).json({ success: true, message: 'Salary logged' });
});

app.get('/api/config', (req, res) => {
    res.json(readConfig());
});

app.post('/api/config', adminLimiter, requireAuth, validate(configSchema.partial()), (req, res) => {
    const config = { ...readConfig(), ...req.validatedBody };
    writeConfig(config);
    console.log('Config updated by admin');
    res.json(config);
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/{*path}', (req, res) => {
    const indexPath = path.join(__dirname, 'public', 'index.html');
    if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.status(404).send('HTML file not found');
    }
});

app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Interner Serverfehler' });
});

app.listen(PORT, () => {
    console.log(`Tarif-Rechner Server running on http://localhost:${PORT}`);
    console.log(`CSV logs will be saved to: ${CSV_FILE}`);
    console.log(`CORS origin: ${CORS_ORIGIN}`);
});
