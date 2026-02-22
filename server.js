// Pluggo CRM SaaS - Backend Server
// Node.js + Express + SQLite Authentication

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'pluggo-secret-key-change-in-production';

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname)));

// Database setup
const db = new sqlite3.Database('./pluggo.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initDatabase();
    }
});

// Initialize database tables
function initDatabase() {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        firstName TEXT NOT NULL,
        lastName TEXT NOT NULL,
        company TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        token TEXT NOT NULL,
        expiresAt DATETIME NOT NULL,
        FOREIGN KEY (userId) REFERENCES users(id)
    )`);

    console.log('Database tables initialized');
}

// Authentication middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid or expired token' });
        }
        req.user = user;
        next();
    });
}

// ==================== AUTH ROUTES ====================

// Register new user
app.post('/api/auth/register', async (req, res) => {
    try {
        const { email, password, firstName, lastName, company } = req.body;

        // Validate required fields
        if (!email || !password || !firstName || !lastName) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if user already exists
        db.get('SELECT id FROM users WHERE email = ?', [email], async (err, user) => {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }
            if (user) {
                return res.status(400).json({ message: 'User already exists' });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Insert new user
            db.run(
                'INSERT INTO users (email, password, firstName, lastName, company) VALUES (?, ?, ?, ?, ?)',
                [email, hashedPassword, firstName, lastName, company || null],
                function(err) {
                    if (err) {
                        return res.status(500).json({ message: 'Error creating user' });
                    }

                    // Generate token
                    const token = jwt.sign(
                        { id: this.lastID, email },
                        JWT_SECRET,
                        { expiresIn: '7d' }
                    );

                    res.status(201).json({
                        message: 'User created successfully',
                        token,
                        user: { id: this.lastID, email, firstName, lastName, company }
                    });
                }
            );
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user
        db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
            if (err) {
                return res.status(500).json({ message: 'Database error' });
            }
            if (!user) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }

            // Verify password
            const validPassword = await bcrypt.compare(password, user.password);
            if (!validPassword) {
                return res.status(401).json({ message: 'Invalid email or password' });
            }

            // Generate token
            const token = jwt.sign(
                { id: user.id, email: user.email },
                JWT_SECRET,
                { expiresIn: '7d' }
            );

            // Store session
            const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
            db.run('INSERT INTO sessions (userId, token, expiresAt) VALUES (?, ?, ?)',
                [user.id, token, expiresAt]);

            res.json({
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    company: user.company
                }
            });
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Logout user
app.post('/api/auth/logout', authenticateToken, (req, res) => {
    db.run('DELETE FROM sessions WHERE token = ?', [req.token], (err) => {
        if (err) {
            return res.status(500).json({ message: 'Error logging out' });
        }
        res.json({ message: 'Logged out successfully' });
    });
});

// Get current user
app.get('/api/auth/me', authenticateToken, (req, res) => {
    db.get('SELECT id, email, firstName, lastName, company, createdAt FROM users WHERE id = ?',
        [req.user.id],
        (err, user) => {
            if (err || !user) {
                return res.status(404).json({ message: 'User not found' });
            }
            res.json(user);
        }
    );
});

// Change password
app.post('/api/auth/change-password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Current and new password required' });
        }

        db.get('SELECT password FROM users WHERE id = ?', [req.user.id], async (err, user) => {
            if (err || !user) {
                return res.status(404).json({ message: 'User not found' });
            }

            const validPassword = await bcrypt.compare(currentPassword, user.password);
            if (!validPassword) {
                return res.status(401).json({ message: 'Current password is incorrect' });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);
            db.run('UPDATE users SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
                [hashedPassword, req.user.id],
                (err) => {
                    if (err) {
                        return res.status(500).json({ message: 'Error updating password' });
                    }
                    res.json({ message: 'Password updated successfully' });
                }
            );
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// ==================== SOCIAL AUTH (OAuth) ====================

// Google OAuth (placeholder - requires actual OAuth setup)
app.get('/api/auth/google', (req, res) => {
    // In production, redirect to Google OAuth
    // For demo, redirect to signup with Google info
    res.redirect('/pages/signup.html?provider=google');
});

// GitHub OAuth (placeholder)
app.get('/api/auth/github', (req, res) => {
    res.redirect('/pages/signup.html?provider=github');
});

// LinkedIn OAuth (placeholder)
app.get('/api/auth/linkedin', (req, res) => {
    res.redirect('/pages/signup.html?provider=linkedin');
});

// ==================== DEMO ROUTES ====================

// Demo login (for testing without registration)
app.post('/api/auth/demo-login', (req, res) => {
    const demoEmail = 'demo@pluggo.com';
    
    db.get('SELECT * FROM users WHERE email = ?', [demoEmail], async (err, user) => {
        if (!user) {
            // Create demo user if not exists
            const hashedPassword = await bcrypt.hash('demo123', 10);
            db.run(
                'INSERT INTO users (email, password, firstName, lastName, company) VALUES (?, ?, ?, ?, ?)',
                [demoEmail, hashedPassword, 'Demo', 'User', 'Pluggo Inc.'],
                function(err) {
                    if (err) {
                        return res.status(500).json({ message: 'Error creating demo user' });
                    }
                    generateToken(this.lastID, demoEmail);
                }
            );
        } else {
            generateToken(user.id, user.email);
        }

        function generateToken(userId, email) {
            const token = jwt.sign({ id: userId, email }, JWT_SECRET, { expiresIn: '7d' });
            res.json({
                message: 'Demo login successful',
                token,
                user: { id: userId, email, firstName: 'Demo', lastName: 'User' }
            });
        }
    });
});

// ==================== HEALTH CHECK ====================

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==================== STATIC FILES ====================

// Serve all HTML files
app.get('*', (req, res) => {
    const filePath = req.path === '/' ? '/index.html' : req.path;
    res.sendFile(path.join(__dirname, filePath), (err) => {
        if (err) {
            res.status(404).sendFile(path.join(__dirname, '404.html'));
        }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Pluggo server running on http://localhost:${PORT}`);
    console.log(`Demo login: POST /api/auth/demo-login with any email/password`);
});

module.exports = app;
