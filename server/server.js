const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const { getDatabase, initializeDatabase } = require('./database');
const { generateToken, authenticateToken, requireAdmin } = require('./auth');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize database
const db = initializeDatabase();

// ========== AUTH ROUTES ==========

app.post('/api/auth/register', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    const id = uuidv4();
    const passwordHash = bcrypt.hashSync(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'user';

    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, name, email, passwordHash, userRole);

    res.status(201).json({ 
      message: 'User created successfully', 
      user: { id, name, email, role: userRole } 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.is_active) {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    const token = generateToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// ========== QR CODE ROUTES ==========

app.get('/api/qrcodes', authenticateToken, (req, res) => {
  try {
    let qrcodes;
    if (req.user.role === 'admin') {
      qrcodes = db.prepare(`
        SELECT q.*, u.name as creator_name 
        FROM qrcodes q 
        JOIN users u ON q.created_by = u.id 
        ORDER BY q.created_at DESC
      `).all();
    } else {
      qrcodes = db.prepare(`
        SELECT * FROM qrcodes 
        WHERE created_by = ? 
        ORDER BY created_at DESC
      `).all(req.user.id);
    }
    res.json(qrcodes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch QR codes' });
  }
});

app.get('/api/qrcodes/:id', authenticateToken, (req, res) => {
  try {
    const qr = db.prepare('SELECT * FROM qrcodes WHERE id = ?').get(req.params.id);
    if (!qr) {
      return res.status(404).json({ error: 'QR code not found' });
    }
    res.json(qr);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch QR code' });
  }
});

app.post('/api/qrcodes', authenticateToken, async (req, res) => {
  try {
    const { name, url } = req.body;
    
    if (!name || !url) {
      return res.status(400).json({ error: 'Name and URL are required' });
    }

    const id = uuidv4();
    const shortCode = uuidv4().substring(0, 8).toUpperCase();

    db.prepare(`
      INSERT INTO qrcodes (id, name, url, short_code, created_by)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, name, url, shortCode, req.user.id);

    const qrDataUrl = await QRCode.toDataURL(url);

    res.status(201).json({
      id,
      name,
      url,
      short_code: shortCode,
      qr_code: qrDataUrl,
      created_by: req.user.id
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create QR code' });
  }
});

app.put('/api/qrcodes/:id', authenticateToken, (req, res) => {
  try {
    const { name, url } = req.body;
    const existing = db.prepare('SELECT * FROM qrcodes WHERE id = ?').get(req.params.id);
    
    if (!existing) {
      return res.status(404).json({ error: 'QR code not found' });
    }

    db.prepare(`
      UPDATE qrcodes SET name = ?, url = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name || existing.name, url || existing.url, req.params.id);

    const updated = db.prepare('SELECT * FROM qrcodes WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update QR code' });
  }
});

app.delete('/api/qrcodes/:id', authenticateToken, (req, res) => {
  try {
    const result = db.prepare('DELETE FROM qrcodes WHERE id = ?').run(req.params.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'QR code not found' });
    }
    res.json({ message: 'QR code deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete QR code' });
  }
});

// Toggle QR code active status
app.patch('/api/qrcodes/:id/toggle', authenticateToken, (req, res) => {
  try {
    const qr = db.prepare('SELECT * FROM qrcodes WHERE id = ?').get(req.params.id);
    if (!qr) {
      return res.status(404).json({ error: 'QR code not found' });
    }

    db.prepare(`
      UPDATE qrcodes SET is_active = ? WHERE id = ?
    `).run(1 - qr.is_active, req.params.id);

    const updated = db.prepare('SELECT * FROM qrcodes WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle QR code' });
  }
});

// ========== SCAN ENDPOINT (public) ==========

app.get('/qr/:shortCode', (req, res) => {
  try {
    const qr = db.prepare('SELECT * FROM qrcodes WHERE short_code = ?').get(req.params.shortCode);
    
    if (!qr) {
      return res.status(404).send('QR Code not found');
    }

    if (!qr.is_active) {
      return res.status(410).send('This QR code is no longer active');
    }

    // Record scan
    const scanId = uuidv4();
    db.prepare(`
      INSERT INTO scans (id, qr_code_id, ip_address, user_agent)
      VALUES (?, ?, ?, ?)
    `).run(scanId, qr.id, req.ip, req.get('User-Agent'));

    // Update scan count
    db.prepare('UPDATE qrcodes SET scan_count = scan_count + 1 WHERE id = ?').run(qr.id);

    // Redirect to URL
    res.redirect(qr.url);
  } catch (error) {
    res.status(500).send('Error processing QR code');
  }
});

// ========== USER MANAGEMENT ROUTES (Admin only) ==========

app.get('/api/users', authenticateToken, requireAdmin, (req, res) => {
  try {
    const users = db.prepare(`
      SELECT id, name, email, role, is_active, created_at, updated_at 
      FROM users 
      ORDER BY created_at DESC
    `).all();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.put('/api/users/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { name, role, is_active } = req.body;
    const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    
    if (!existing) {
      return res.status(404).json({ error: 'User not found' });
    }

    db.prepare(`
      UPDATE users 
      SET name = ?, role = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name || existing.name, role || existing.role, is_active ?? existing.is_active, req.params.id);

    const updated = db.prepare(`
      SELECT id, name, email, role, is_active, created_at, updated_at 
      FROM users WHERE id = ?
    `).get(req.params.id);

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

app.delete('/api/users/:id', authenticateToken, requireAdmin, (req, res) => {
  try {
    const result = db.prepare('DELETE FROM users WHERE id = ? AND role != ?').run(
      req.params.id, 'admin'
    );
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found or cannot delete admin' });
    }
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ========== DASHBOARD STATS ==========

app.get('/api/stats', authenticateToken, (req, res) => {
  try {
    const stats = {};
    
    if (req.user.role === 'admin') {
      stats.totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
      stats.totalQRCodes = db.prepare('SELECT COUNT(*) as count FROM qrcodes').get().count;
      stats.totalScans = db.prepare('SELECT COUNT(*) as count FROM scans').get().count;
      stats.activeQRCodes = db.prepare('SELECT COUNT(*) as count FROM qrcodes WHERE is_active = 1').get().count;
    } else {
      stats.totalQRCodes = db.prepare('SELECT COUNT(*) as count FROM qrcodes WHERE created_by = ?').get(req.user.id).count;
      stats.totalScans = db.prepare(`
        SELECT COUNT(*) as count FROM scans s
        JOIN qrcodes q ON s.qr_code_id = q.id
        WHERE q.created_by = ?
      `).get(req.user.id).count;
      stats.activeQRCodes = db.prepare('SELECT COUNT(*) as count FROM qrcodes WHERE created_by = ? AND is_active = 1').get(req.user.id).count;
    }

    // Recent scans
    stats.recentScans = db.prepare(`
      SELECT s.*, q.name as qr_name, q.url as qr_url
      FROM scans s
      JOIN qrcodes q ON s.qr_code_id = q.id
      ORDER BY s.scanned_at DESC
      LIMIT 10
    `).all();

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// ========== GET SCAN HISTORY FOR QR CODE ==========

app.get('/api/qrcodes/:id/scans', authenticateToken, (req, res) => {
  try {
    const scans = db.prepare(`
      SELECT * FROM scans 
      WHERE qr_code_id = ? 
      ORDER BY scanned_at DESC
      LIMIT 50
    `).all(req.params.id);
    res.json(scans);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch scan history' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 QR Tagging System server running on http://localhost:${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}/api/stats`);
  console.log(`🔑 Default admin: admin@qrsystem.com / admin123`);
});
