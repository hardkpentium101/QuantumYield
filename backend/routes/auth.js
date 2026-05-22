import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ReferralClosure from '../models/ReferralClosure.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// Closure rows insert helper
const insertClosureRows = async (newUserId, parentUserId) => {
  const selfRow = { ancestorId: newUserId, descendantId: newUserId, depth: 0 };
  if (!parentUserId) {
    return ReferralClosure.insertMany([selfRow]);
  }

  // Copy all ancestor rows of the parent, increment depth by 1
  const parentAncestors = await ReferralClosure.find({ descendantId: parentUserId });
  const newRows = parentAncestors.map(row => ({
    ancestorId: row.ancestorId,
    descendantId: newUserId,
    depth: row.depth + 1,
  }));
  return ReferralClosure.insertMany([selfRow, ...newRows]);
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { fullName, email, password, referralCode: sponsorCode } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    // 1. Check email uniqueness
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    // 2. Resolve sponsor code if provided
    let sponsorId = null;
    if (sponsorCode) {
      const sponsor = await User.findOne({ referralCode: sponsorCode.trim().toUpperCase() });
      if (!sponsor) {
        return res.status(400).json({ message: 'Invalid referral code' });
      }
      sponsorId = sponsor._id;
    }

    // 3. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create and save user
    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
      referredBy: sponsorId,
    });

    await newUser.save();

    // 5. Insert closure table rows
    await insertClosureRows(newUser._id, sponsorId);

    // 6. Sign JWT token
    const token = jwt.sign(
      { id: newUser._id, email: newUser.email },
      process.env.JWT_SECRET || 'fallback_jwt_secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        _id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        referralCode: newUser.referralCode,
        referredBy: newUser.referredBy,
        walletBalance: newUser.walletBalance.toString(),
      },
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || 'fallback_jwt_secret',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        referralCode: user.referralCode,
        referredBy: user.referredBy,
        walletBalance: user.walletBalance.toString(),
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    console.error('Verify token error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

export default router;
