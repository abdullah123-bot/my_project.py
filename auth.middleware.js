const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRY = '24h';

// Mock user database (replace with real DB)
const users = {
  'doctor@hospital.com': {
    id: uuidv4(),
    email: 'doctor@hospital.com',
    password: 'hashed_password', // In production, use bcrypt
    role: 'doctor',
    institution: 'City Hospital'
  },
  'admin@hospital.com': {
    id: uuidv4(),
    email: 'admin@hospital.com',
    password: 'hashed_password',
    role: 'admin',
    institution: 'City Hospital'
  },
  'patient@email.com': {
    id: uuidv4(),
    email: 'patient@email.com',
    password: 'hashed_password',
    role: 'patient',
    institution: 'City Hospital'
  }
};

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      institution: user.institution
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
};

// Login endpoint
const login = (req, res) => {
  const { email, password } = req.body;
  
  const user = users[email];
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // In production, compare hashed password with bcrypt
  const sessionId = uuidv4(); // Generate unique session ID for this login
  const token = generateToken(user);
  
  res.json({
    sessionId, // Add session ID to identify this specific login event
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      institution: user.institution
    }
  });
};

// Verify JWT Middleware
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token', details: err.message });
  }
};

module.exports = {
  generateToken,
  verifyToken,
  login,
  JWT_SECRET
};
