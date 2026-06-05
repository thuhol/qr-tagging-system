const mongoose = require('mongoose');

async function connectToMongoDB() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    
    if (!mongoUri) {
      throw new Error('MONGODB_URI environment variable is required for production');
    }

    await mongoose.connect(mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log('✅ Connected to MongoDB Atlas');
    return mongoose.connection;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    throw error;
  }
}

// User Model
const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password_hash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  is_active: { type: Boolean, default: true },
}, {
  timestamps: true,
});

// QRCode Model
const qrCodeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  url: { type: String, required: true },
  short_code: { type: String, required: true, unique: true },
  created_by: { type: String, required: true },
  scan_count: { type: Number, default: 0 },
  is_active: { type: Boolean, default: true },
}, {
  timestamps: true,
});

// Scan Model
const scanSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  qr_code_id: { type: String, required: true },
  ip_address: { type: String },
  user_agent: { type: String },
}, {
  timestamps: true,
});

// Create indexes
qrCodeSchema.index({ short_code: 1 });
scanSchema.index({ qr_code_id: 1 });
scanSchema.index({ createdAt: -1 });

const User = mongoose.model('User', userSchema);
const QRCode = mongoose.model('QRCode', qrCodeSchema);
const Scan = mongoose.model('Scan', scanSchema);

async function initializeMongoDB() {
  // Create default admin if not exists
  const adminExists = await User.findOne({ role: 'admin' });
  
  if (!adminExists) {
    const bcrypt = require('bcryptjs');
    const { v4: uuidv4 } = require('uuid');
    
    await User.create({
      id: 'admin-001',
      name: 'Admin',
      email: 'admin@qrsystem.com',
      password_hash: bcrypt.hashSync('admin123', 10),
      role: 'admin',
      is_active: true,
    });
    
    console.log('👤 Default admin user created');
  }
}

module.exports = {
  connectToMongoDB,
  User,
  QRCode,
  Scan,
  initializeMongoDB,
};
