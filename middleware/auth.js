const crypto = require('crypto');

const sessions = new Map();

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function generateToken() {
    return crypto.randomBytes(32).toString('hex');
}

function cleanupSessions() {
    const now = Date.now();
    for (const [token, data] of sessions) {
        if (now - data.createdAt > SESSION_TTL_MS) {
            sessions.delete(token);
        }
    }
}

function login(req, res) {
    const { password } = req.validatedBody;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword || password !== adminPassword) {
        return res.status(401).json({ error: 'Ungültiges Passwort' });
    }

    cleanupSessions();
    const token = generateToken();
    sessions.set(token, { createdAt: Date.now() });

    res.json({ token, expiresIn: Math.floor(SESSION_TTL_MS / 1000) });
}

function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authentifizierung erforderlich' });
    }

    const token = authHeader.slice(7);
    const session = sessions.get(token);

    if (!session) {
        return res.status(401).json({ error: 'Ungültiges oder abgelaufenes Token' });
    }

    if (Date.now() - session.createdAt > SESSION_TTL_MS) {
        sessions.delete(token);
        return res.status(401).json({ error: 'Token abgelaufen' });
    }

    req.session = session;
    next();
}

module.exports = { login, requireAuth };
