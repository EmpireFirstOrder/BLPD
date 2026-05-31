const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'TPPD_SECRET_KEY_2024_SECURE';

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname)));

// Database file path
const DB_FILE = path.join(__dirname, 'database.json');

// Initialize database if it doesn't exist
function initializeDatabase() {
    if (!fs.existsSync(DB_FILE)) {
        const defaultData = {
            users: [
                {
                    id: 1,
                    username: 'OWNER-001',
                    password: bcrypt.hashSync('TerrebonneChief2024!', 10),
                    badge: '#0001',
                    name: 'Owner Account',
                    rank: 'Chief',
                    email: 'owner@tppd.local',
                    profilePhoto: null,
                    bio: '',
                    contact: '',
                    createdAt: new Date().toISOString(),
                    isActive: true
                }
            ],
            announcements: [],
            activityLogs: [],
            certifications: []
        };
        fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2));
        console.log('✅ Database initialized with Owner account');
    }
}

// Read database
function readDatabase() {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading database:', error);
        return { users: [] };
    }
}

// Write database
function writeDatabase(data) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error writing database:', error);
    }
}

// Middleware to verify JWT token
function verifyToken(req, res, next) {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }
    
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}

// ===== AUTHENTICATION ROUTES =====

// Login
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }
    
    const db = readDatabase();
    const user = db.users.find(u => u.username === username);
    
    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    if (!user.isActive) {
        return res.status(401).json({ error: 'Account is inactive' });
    }
    
    const passwordMatch = bcrypt.compareSync(password, user.password);
    
    if (!passwordMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
        { id: user.id, username: user.username, rank: user.rank },
        SECRET_KEY,
        { expiresIn: '24h' }
    );
    
    // Log the login activity
    if (!db.activityLogs) db.activityLogs = [];
    db.activityLogs.unshift({
        id: Date.now(),
        action: 'User Login',
        user: user.username,
        timestamp: new Date().toISOString(),
        details: `${user.rank} ${user.name} logged in`
    });
    // Keep only last 100 logs
    if (db.activityLogs.length > 100) db.activityLogs = db.activityLogs.slice(0, 100);
    writeDatabase(db);
    
    res.json({
        success: true,
        token,
        user: {
            id: user.id,
            username: user.username,
            badge: user.badge,
            name: user.name,
            rank: user.rank,
            profilePhoto: user.profilePhoto
        }
    });
});

// Logout
app.post('/api/auth/logout', verifyToken, (req, res) => {
    res.json({ success: true, message: 'Logged out successfully' });
});

// ===== USER ROUTES =====

// Get current user profile
app.get('/api/user/profile', verifyToken, (req, res) => {
    const db = readDatabase();
    const user = db.users.find(u => u.id === req.user.id);
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
        id: user.id,
        username: user.username,
        badge: user.badge,
        name: user.name,
        rank: user.rank,
        email: user.email,
        profilePhoto: user.profilePhoto,
        bio: user.bio,
        contact: user.contact,
        createdAt: user.createdAt
    });
});

// Update user profile
app.put('/api/user/profile', verifyToken, (req, res) => {
    const { name, email, bio, contact } = req.body;
    const db = readDatabase();
    const userIndex = db.users.findIndex(u => u.id === req.user.id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    if (name) db.users[userIndex].name = name;
    if (email) db.users[userIndex].email = email;
    if (bio !== undefined) db.users[userIndex].bio = bio;
    if (contact !== undefined) db.users[userIndex].contact = contact;
    
    writeDatabase(db);
    
    res.json({
        success: true,
        message: 'Profile updated successfully',
        user: db.users[userIndex]
    });
});

// Upload profile photo
app.post('/api/user/profile-photo', verifyToken, (req, res) => {
    const { photoData } = req.body;
    
    if (!photoData) {
        return res.status(400).json({ error: 'Photo data required' });
    }
    
    const db = readDatabase();
    const userIndex = db.users.findIndex(u => u.id === req.user.id);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    db.users[userIndex].profilePhoto = photoData;
    writeDatabase(db);
    
    res.json({
        success: true,
        message: 'Profile photo updated successfully'
    });
});

// Change password
app.post('/api/user/change-password', verifyToken, (req, res) => {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: 'Current and new password required' });
    }
    
    const db = readDatabase();
    const user = db.users.find(u => u.id === req.user.id);
    
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    const passwordMatch = bcrypt.compareSync(currentPassword, user.password);
    
    if (!passwordMatch) {
        return res.status(401).json({ error: 'Current password is incorrect' });
    }
    
    const userIndex = db.users.findIndex(u => u.id === req.user.id);
    db.users[userIndex].password = bcrypt.hashSync(newPassword, 10);
    writeDatabase(db);
    
    res.json({
        success: true,
        message: 'Password changed successfully'
    });
});

// ===== USER MANAGEMENT ROUTES (High Command Only) =====

// Get all users
app.get('/api/users', verifyToken, (req, res) => {
    // Check if user is High Command
    const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
    if (!highCommandRanks.includes(req.user.rank)) {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const db = readDatabase();
    const users = db.users.map(u => ({
        id: u.id,
        username: u.username,
        badge: u.badge,
        name: u.name,
        rank: u.rank,
        email: u.email,
        isActive: u.isActive,
        createdAt: u.createdAt,
        profilePhoto: u.profilePhoto
    }));
    
    res.json(users);
});

// Create new user
app.post('/api/users', verifyToken, (req, res) => {
    // Check if user is High Command
    const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
    if (!highCommandRanks.includes(req.user.rank)) {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const { username, password, badge, name, rank, email } = req.body;
    
    if (!username || !password || !badge || !name || !rank) {
        return res.status(400).json({ error: 'All fields required' });
    }
    
    const db = readDatabase();
    
    // Check if username already exists
    if (db.users.find(u => u.username === username)) {
        return res.status(400).json({ error: 'Username already exists' });
    }
    
    const newUser = {
        id: Math.max(...db.users.map(u => u.id), 0) + 1,
        username,
        password: bcrypt.hashSync(password, 10),
        badge,
        name,
        rank,
        email: email || '',
        profilePhoto: null,
        bio: '',
        contact: '',
        createdAt: new Date().toISOString(),
        isActive: true
    };
    
    db.users.push(newUser);
    writeDatabase(db);
    
    res.json({
        success: true,
        message: 'User created successfully',
        user: {
            id: newUser.id,
            username: newUser.username,
            badge: newUser.badge,
            name: newUser.name,
            rank: newUser.rank
        }
    });
});

// Update user
app.put('/api/users/:id', verifyToken, (req, res) => {
    // Check if user is High Command
    const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
    if (!highCommandRanks.includes(req.user.rank)) {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const userId = parseInt(req.params.id);
    const { name, rank, email, isActive } = req.body;
    
    const db = readDatabase();
    const userIndex = db.users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    if (name) db.users[userIndex].name = name;
    if (rank) db.users[userIndex].rank = rank;
    if (email) db.users[userIndex].email = email;
    if (isActive !== undefined) db.users[userIndex].isActive = isActive;
    
    writeDatabase(db);
    
    res.json({
        success: true,
        message: 'User updated successfully',
        user: db.users[userIndex]
    });
});

// Delete user
app.delete('/api/users/:id', verifyToken, (req, res) => {
    // Check if user is High Command
    const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
    if (!highCommandRanks.includes(req.user.rank)) {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const userId = parseInt(req.params.id);
    
    // Prevent deleting the Owner account
    if (userId === 1) {
        return res.status(400).json({ error: 'Cannot delete Owner account' });
    }
    
    const db = readDatabase();
    const userIndex = db.users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    db.users.splice(userIndex, 1);
    writeDatabase(db);
    
    res.json({
        success: true,
        message: 'User deleted successfully'
    });
});

// ===== HEALTH CHECK =====

app.get('/api/health', (req, res) => {
    res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// ===== HANDBOOK ROUTES =====

// Get handbook content
app.get('/api/handbook', (req, res) => {
    const handbookContent = {
        sections: [
            {
                id: 1,
                title: 'Code of Conduct',
                content: 'All officers are expected to maintain the highest standards of professionalism...'
            },
            {
                id: 2,
                title: 'Patrol Procedures',
                content: 'Officers on patrol duty must maintain radio contact at all times...'
            }
        ]
    };
    res.json(handbookContent);
});

// ===== CONTRABAND ROUTES =====

// Get contraband list
app.get('/api/contraband', (req, res) => {
    const contraband = {
        classA: [
            { name: 'Military Weapons', description: 'Grizzly, Timberwolf, Dragonfang', penalty: '$5000 + 30 min jail' },
            { name: 'Explosives', description: 'C4, Grenades, Landmines', penalty: '$4000 + 25 min jail' }
        ],
        classB: [
            { name: 'Assault Rifles', description: 'Unlicensed weapons', penalty: '$2000 + 15 min jail' }
        ],
        classC: [
            { name: 'Handguns', description: 'Unlicensed handguns', penalty: '$500 + confiscation' }
        ]
    };
    res.json(contraband);
});

// ===== STATISTICS ROUTES =====

// Get dashboard statistics
app.get('/api/stats/dashboard', verifyToken, (req, res) => {
    const db = readDatabase();
    res.json({
        totalOfficers: db.users.length,
        activeToday: Math.floor(db.users.length * 0.75),
        contrabanditems: 47,
        procedures: 15,
        ranks: 12
    });
});

// ===== ANNOUNCEMENTS ROUTES =====

// Get announcements
app.get('/api/announcements', (req, res) => {
    const db = readDatabase();
    const announcements = db.announcements && db.announcements.length > 0 
        ? db.announcements 
        : [
            {
                id: 1,
                title: 'Mandatory Training Session',
                content: 'All officers must attend the training session on June 5th',
                author: 'Chief Anderson',
                date: new Date().toISOString(),
                important: true
            },
            {
                id: 2,
                title: 'New Equipment Available',
                content: 'Check the armory for newly issued tactical gear',
                author: 'Captain Johnson',
                date: new Date().toISOString(),
                important: false
            }
        ];
    res.json(announcements);
});

// Create announcement (High Command only)
app.post('/api/announcements', verifyToken, (req, res) => {
    if (req.user.rank !== 'Chief' && req.user.rank !== 'Deputy Chief' && req.user.rank !== 'Captain' && req.user.rank !== 'Lieutenant') {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const { title, content, important } = req.body;
    
    if (!title || !content) {
        return res.status(400).json({ error: 'Title and content required' });
    }
    
    const db = readDatabase();
    
    const announcement = {
        id: Date.now(),
        title,
        content,
        author: req.user.username,
        date: new Date().toISOString(),
        important: important || false
    };
    
    if (!db.announcements) db.announcements = [];
    db.announcements.unshift(announcement);
    
    writeDatabase(db);
    
    res.json({
        success: true,
        message: 'Announcement created',
        announcement
    });
});

// ===== ACTIVITY LOG ROUTES =====

// Get activity logs (High Command only)
app.get('/api/logs/activity', verifyToken, (req, res) => {
    if (req.user.rank !== 'Chief' && req.user.rank !== 'Deputy Chief' && req.user.rank !== 'Captain' && req.user.rank !== 'Lieutenant') {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const db = readDatabase();
    const logs = db.activityLogs && db.activityLogs.length > 0 
        ? db.activityLogs 
        : [
            {
                id: 1,
                action: 'User Login',
                user: 'OWNER-001',
                timestamp: new Date().toISOString(),
                details: 'Chief logged in'
            },
            {
                id: 2,
                action: 'Profile Updated',
                user: 'Officer-001',
                timestamp: new Date().toISOString(),
                details: 'Profile photo uploaded'
            }
        ];
    
    res.json(logs);
});

// ===== CERTIFICATIONS ROUTES =====

// Initialize certifications in database
function initializeCertifications() {
    const db = readDatabase();
    if (!db.certifications) {
        db.certifications = [];
        writeDatabase(db);
    }
}

// Get user certifications
app.get('/api/user/certifications', verifyToken, (req, res) => {
    initializeCertifications();
    const db = readDatabase();
    const userCerts = db.certifications.filter(c => c.userId === req.user.id);
    res.json(userCerts);
});

// Request certifications
app.post('/api/certifications/request', verifyToken, (req, res) => {
    const { certifications, notes, username } = req.body;
    
    if (!certifications || certifications.length === 0) {
        return res.status(400).json({ error: 'No certifications selected' });
    }
    
    initializeCertifications();
    const db = readDatabase();
    
    const newRequests = [];
    
    certifications.forEach(certType => {
        const existing = db.certifications.find(c => 
            c.userId === req.user.id && c.type === certType && c.status === 'pending'
        );
        
        const alreadyOwned = db.certifications.find(c => 
            c.userId === req.user.id && c.type === certType && c.status === 'approved'
        );
        
        if (!existing && !alreadyOwned) {
            const newCert = {
                id: Date.now() + Math.random(),
                userId: req.user.id,
                username: username || req.user.username,
                name: getCertName(certType),
                type: certType,
                status: 'pending',
                date: null,
                notes: notes || '',
                requestedAt: new Date().toISOString()
            };
            db.certifications.push(newCert);
            newRequests.push(newCert);
        }
    });
    
    writeDatabase(db);
    
    res.json({ success: true, message: 'Certification request submitted', requests: newRequests });
});

// Get all pending requests (High Command only)
app.get('/api/certifications/pending', verifyToken, (req, res) => {
    const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
    if (!highCommandRanks.includes(req.user.rank)) {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    
    initializeCertifications();
    const db = readDatabase();
    const pending = db.certifications.filter(c => c.status === 'pending');
    res.json(pending);
});

// Approve/Deny certification (High Command only)
app.post('/api/certifications/:id/respond', verifyToken, (req, res) => {
    const highCommandRanks = ['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'];
    if (!highCommandRanks.includes(req.user.rank)) {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    
    const { approved } = req.body;
    const certId = parseFloat(req.params.id);
    
    initializeCertifications();
    const db = readDatabase();
    const certIndex = db.certifications.findIndex(c => c.id === certId);
    
    if (certIndex === -1) {
        return res.status(404).json({ error: 'Certification not found' });
    }
    
    if (approved) {
        db.certifications[certIndex].status = 'approved';
        db.certifications[certIndex].date = new Date().toISOString().split('T')[0];
    } else {
        db.certifications[certIndex].status = 'denied';
    }
    
    writeDatabase(db);
    
    res.json({ success: true, message: approved ? 'Certification approved' : 'Certification denied' });
});

function getCertName(type) {
    const names = {
        'pistol': 'Pistol Certification',
        'shotgun': 'Shotgun Certification',
        'smg': 'Submachine Gun Certification',
        'semi-auto': 'Semi-Auto Rifle Certification',
        'auto-rifle': 'Automatic Rifle Certification'
    };
    return names[type] || type;
}

// ===== RADIO CODES ROUTES =====

// Get radio codes
app.get('/api/radio-codes', (req, res) => {
    const codes = {
        priority: [
            { code: 'Code 0', meaning: 'Officer needs immediate assistance' },
            { code: 'Code 1', meaning: 'Routine call' },
            { code: 'Code 2', meaning: 'Urgent call' },
            { code: 'Code 3', meaning: 'Emergency response' }
        ],
        tenCodes: [
            { code: '10-4', meaning: 'Acknowledged' },
            { code: '10-8', meaning: 'In service' },
            { code: '10-20', meaning: 'Location' },
            { code: '10-99', meaning: 'Officer needs help' }
        ],
        crimeCodes: [
            { code: '187', meaning: 'Murder' },
            { code: '211', meaning: 'Robbery' },
            { code: '415', meaning: 'Disturbance' },
            { code: '459', meaning: 'Burglary' }
        ]
    };
    
    res.json(codes);
});

// ===== RANKS ROUTES =====

// Get all ranks
app.get('/api/ranks', (req, res) => {
    const ranks = [
        {
            id: 1,
            name: 'Chief',
            icon: '⭐⭐⭐',
            description: 'Head of TPPD',
            permissions: ['all']
        },
        {
            id: 2,
            name: 'Deputy Chief',
            icon: '⭐⭐',
            description: '2nd in command',
            permissions: ['admin', 'manage_users', 'edit_handbook']
        },
        {
            id: 3,
            name: 'Captain',
            icon: '⭐',
            description: 'Division leadership',
            permissions: ['admin', 'manage_users', 'edit_handbook']
        },
        {
            id: 4,
            name: 'Lieutenant',
            icon: '🎖️',
            description: 'Shift supervision',
            permissions: ['manage_users', 'edit_handbook']
        },
        {
            id: 5,
            name: 'Sergeant',
            icon: '🎖️',
            description: 'Field supervisor',
            permissions: []
        },
        {
            id: 6,
            name: 'Officer',
            icon: '👮',
            description: 'Standard patrol',
            permissions: []
        }
    ];
    
    res.json(ranks);
});

// ===== PROCEDURES ROUTES =====

// Get procedures
app.get('/api/procedures', (req, res) => {
    const procedures = [
        {
            id: 1,
            title: 'Traffic Stop Procedure',
            steps: [
                'Activate emergency lights',
                'Call in the stop',
                'Approach with caution',
                'Request license and registration',
                'Issue citation or warning'
            ]
        },
        {
            id: 2,
            title: 'Arrest Procedure',
            steps: [
                'Search the prisoner',
                'Inform of charges',
                'Use /case to charge',
                'Transport to station',
                'Complete arrest report'
            ]
        }
    ];
    
    res.json(procedures);
});

// ===== STATISTICS ROUTES =====

// Get officer statistics
app.get('/api/user/statistics', verifyToken, (req, res) => {
    const stats = {
        hoursOnDuty: 156,
        arrestsMade: 42,
        raidsParticipated: 18,
        commendations: 5,
        disciplinaryActions: 0
    };
    
    res.json(stats);
});

// ===== SEARCH ROUTES =====

// Search handbook
app.get('/api/search', (req, res) => {
    const query = req.query.q || '';
    
    if (!query) {
        return res.status(400).json({ error: 'Search query required' });
    }
    
    const results = [
        {
            type: 'procedure',
            title: 'Traffic Stop Procedure',
            description: 'How to conduct a traffic stop',
            url: 'procedures.html'
        },
        {
            type: 'contraband',
            title: 'Class A Contraband',
            description: 'Highly illegal items',
            url: 'contraband.html'
        }
    ];
    
    res.json(results);
});

// ===== START SERVER =====

initializeDatabase();

app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║         🚔 TPPD POLICE HANDBOOK SERVER RUNNING 🚔             ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝

✅ Server is running on: http://localhost:${PORT}
✅ API endpoints available at: http://localhost:${PORT}/api

📝 Login Credentials:
   Username: OWNER-001
   Password: TerrebonneChief2024!

📂 Database file: ${DB_FILE}

🛑 To stop the server, press Ctrl+C

════════════════════════════════════════════════════════════════
    `);
});

module.exports = app;
