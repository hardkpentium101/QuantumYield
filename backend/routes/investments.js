import express from 'express';
import mongoose from 'mongoose';
import Investment from '../models/Investment.js';
import User from '../models/User.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

const PLANS = {
  basic:    { dailyRoiRate: 0.005, durationDays: 30 },
  standard: { dailyRoiRate: 0.008, durationDays: 60 },
  premium:  { dailyRoiRate: 0.012, durationDays: 90 },
};

// GET /api/investments - Get all investments of the logged-in user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const investments = await Investment.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(investments);
  } catch (err) {
    console.error('Fetch investments error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// POST /api/investments - Create a new investment from wallet balance
router.post('/', authMiddleware, async (req, res) => {
  const { plan, amount: rawAmount } = req.body;
  const amount = parseFloat(rawAmount);

  if (!plan || !PLANS[plan]) {
    return res.status(400).json({ message: 'Invalid or missing plan type' });
  }

  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Amount must be a positive number' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const walletBalance = parseFloat(user.walletBalance.toString());
    if (walletBalance < amount) {
      return res.status(400).json({ message: 'Insufficient wallet balance' });
    }

    // Deduct amount from wallet
    const updatedBalance = parseFloat((walletBalance - amount).toFixed(6));
    user.walletBalance = mongoose.Types.Decimal128.fromString(updatedBalance.toString());
    await user.save();

    // Create investment with normalized dates (midnight UTC)
    const planConfig = PLANS[plan];
    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setUTCDate(startDate.getUTCDate() + planConfig.durationDays);

    const investment = new Investment({
      userId: req.user.id,
      amount: mongoose.Types.Decimal128.fromString(amount.toString()),
      plan,
      dailyRoiRate: mongoose.Types.Decimal128.fromString(planConfig.dailyRoiRate.toString()),
      startDate,
      endDate,
      status: 'active'
    });

    await investment.save();

    res.status(201).json({
      message: 'Investment active successfully',
      investment,
      walletBalance: user.walletBalance.toString()
    });
  } catch (err) {
    console.error('Create investment error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// POST /api/investments/deposit - Simulates adding funds to user's wallet
router.post('/deposit', authMiddleware, async (req, res) => {
  const { amount: rawAmount } = req.body;
  const amount = parseFloat(rawAmount);

  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Deposit amount must be a positive number' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const currentBalance = parseFloat(user.walletBalance.toString());
    const updatedBalance = parseFloat((currentBalance + amount).toFixed(6));
    user.walletBalance = mongoose.Types.Decimal128.fromString(updatedBalance.toString());

    await user.save();

    res.json({
      message: 'Deposit successful',
      walletBalance: user.walletBalance.toString()
    });
  } catch (err) {
    console.error('Deposit error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

export default router;
