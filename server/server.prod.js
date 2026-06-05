const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const { connectToMongoDB, User, QRCode: QRCodeModel, Scan, initializeMongoDB } = require('./mongodb');
const { generateToken, authenticateToken, requireAdmin } = require('./auth');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS configuration for production
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200,
};

// Middleware
app.use(cors(corsOptions));
app.use(helmet({ 
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========== AUTH ROUTES ==========

app.post('/api/auth/register', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    const id = uuidv4();
    const passwordHash = bcrypt.hashSync(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'user';

    await User.create({
      id,
      name,
      email,
      password_hash: passwordHash,
      role: userRole,
    });

    res.status(201).json({ 
      message: 'User created successfully', 
      user: { id, name, email, role: userRole } 
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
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
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ========== QR CODE ROUTES ==========

app.get('/api/qrcodes', authenticateToken, async (req, res) => {
  try {
    let qrcodes;
    if (req.user.role === 'admin') {
      qrcodes = await QRCodeModel.find().sort({ createdAt: -1 }).lean();
    } else {
      qrcodes = await QRCodeModel.find({ created_by: req.user.id }).sort({ createdAt: -1 }).lean();
    }
    res.json(qrcodes);
  } catch (error) {
    console.error('Get QR codes error:', error);
    res.status(500).json({ error: 'Failed to fetch QR codes' });
  }
});

app.get('/api/qrcodes/:id', authenticateToken, async (req, res) => {
  try {
    const qr = await QRCodeModel.findOne({ id: req.params.id }).lean();
    if (!qr) {
      return res.status(404).json({ error: 'QR code not found' });
    }
    res.json(qr);
  } catch (error) {
    console.error('Get QR code error:', error);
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

    await QRCodeModel.create({
      id,
      name,
      url,
      short_code: shortCode,
      created_by: req.user.id,
    });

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
    console.error('Create QR code error:', error);
    res.status(500).json({ error: 'Failed to create QR code' });
  }
});

app.put('/api/qrcodes/:id', authenticateToken, async (req, res) => {
  try {
    const { name, url } = req.body;
    const existing = await QRCodeModel.findOne({ id: req.params.id });
    
    if (!existing) {
      return res.status(404).json({ error: 'QR code not found' });
    }

    existing.name = name || existing.name;
    existing.url = url || existing.url;
    await existing.save();

    const updated = await QRCodeModel.findOne({ id: req.params.id }).lean();
    res.json(updated);
  } catch (error) {
    console.error('Update QR code error:', error);
    res.status(500).json({ error: 'Failed to update QR code' });
  }
});

app.delete('/api/qrcodes/:id', authenticateToken, async (req, res) => {
  try {
    const result = await QRCodeModel.deleteOne({ id: req.params.id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'QR code not found' });
    }
    res.json({ message: 'QR code deleted' });
  } catch (error) {
    console.error('Delete QR code error:', error);
    res.status(500).json({ error: 'Failed to delete QR code' });
  }
});

// Toggle QR code active status
app.patch('/api/qrcodes/:id/toggle', authenticateToken, async (req, res) => {
  try {
    const qr = await QRCodeModel.findOne({ id: req.params.id });
    if (!qr) {
      return res.status(404).json({ error: 'QR code not found' });
    }

    qr.is_active = !qr.is_active;
    await qr.save();

    const updated = await QRCodeModel.findOne({ id: req.params.id }).lean();
    res.json(updated);
  } catch (error) {
    console.error('Toggle QR code error:', error);
    res.status(500).json({ error: 'Failed to toggle QR code' });
  }
});

// ========== SCAN ENDPOINT (public) ==========

app.get('/qr/:shortCode', async (req, res) => {
  try {
    const qr = await QRCodeModel.findOne({ short_code: req.params.shortCode });
    
    if (!qr) {
      return res.status(404).send('QR Code not found');
    }

    if (!qr.is_active) {
      return res.status(410).send('This QR code is no longer active');
    }

    // Record scan
    const scanId = uuidv4();
    await Scan.create({
      id: scanId,
      qr_code_id: qr.id,
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
    });

    // Update scan count
    await QRCodeModel.updateOne(
      { id: qr.id },
      { $inc: { scan_count: 1 } }
    );

    // Redirect to URL
    res.redirect(qr.url);
  } catch (error) {
    console.error('Scan error:', error);
    res.status(500).send('Error processing QR code');
  }
});

// ========== USER MANAGEMENT ROUTES (Admin only) ==========

app.get('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await User.find()
      .select('id name email role is_active createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean();
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, role, is_active } = req.body;
    const existing = await User.findOne({ id: req.params.id });
    
    if (!existing) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (name) existing.name = name;
    if (role) existing.role = role;
    if (is_active !== undefined) existing.is_active = is_active;
    
    await existing.save();

    const updated = await User.findOne({ id: req.params.id })
      .select('id name email role is_active createdAt updatedAt')
      .lean();

    res.json(updated);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

app.delete('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await User.deleteOne({ 
      id: req.params.id, 
      role: { $ne: 'admin' } 
    });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'User not found or cannot delete admin' });
    }
    res.json({ message: 'User deleted' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// ========== DASHBOARD STATS ==========

app.get('/api/stats', authenticateToken, async (req, res) => {
  try {
    const stats = {};
    
    if (req.user.role === 'admin') {
      stats.totalUsers = await User.countDocuments();
      stats.totalQRCodes = await QRCodeModel.countDocuments();
      stats.totalScans = await Scan.countDocuments();
      stats.activeQRCodes = await QRCodeModel.countDocuments({ is_active: true });
    } else {
      stats.totalQRCodes = await QRCodeModel.countDocuments({ created_by: req.user.id });
      stats.totalScans = await Scan.countDocuments({ 
        qr_code_id: { $in: await QRCodeModel.find({ created_by: req.user.id }).distinct('id') }
      });
      stats.activeQRCodes = await QRCodeModel.countDocuments({ 
        created_by: req.user.id, 
        is_active: true 
      });
    }

    // Recent scans
    stats.recentScans = await Scan.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate({
        path: 'qr_code_id',
        model: 'QRCode',
        select: 'name url',
      })
      .lean();

    // Transform recent scans for frontend
    stats.recentScans = stats.recentScans.map(scan => ({
      ...scan,
      qr_name: scan.qr_code_id?.name || 'Unknown',
      qr_url: scan.qr_code_id?.url || 'Unknown',
    }));

    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// ========== GET SCAN HISTORY FOR QR CODE ==========

app.get('/api/qrcodes/:id/scans', authenticateToken, async (req, res) => {
  try {
    const scans = await Scan.find({ qr_code_id: req.params.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json(scans);
  } catch (error) {
    console.error('Get scans error:', error);
    res.status(500).json({ error: 'Failed to fetch scan history' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 QR Tagging System server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  // Connect to MongoDB and initialize
  try {
    await connectToMongoDB();
    await initializeMongoDB();
    console.log('🔑 Default admin: admin@qrsystem.com / admin123');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
});
