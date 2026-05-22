import express from 'express';
import mongoose from 'mongoose';
import ReferralClosure from '../models/ReferralClosure.js';
import LevelIncomeLedger from '../models/LevelIncomeLedger.js';
import { buildReferralTree } from '../services/referralService.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// GET /api/referrals/tree - Fetch nested referral tree
router.get('/tree', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  try {
    // 1. Pull all descendants in ONE query (no depth limit)
    const rows = await ReferralClosure.find({
      ancestorId: userId,
      depth: { $gte: 1 }
    }).populate('descendantId', 'fullName email referralCode referredBy createdAt');

    // 2. Build tree in JS
    const tree = await buildReferralTree(rows, userId);
    res.json(tree);
  } catch (err) {
    console.error('Fetch referral tree error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// GET /api/referrals/income - Fetch level income ledger transactions
router.get('/income', authMiddleware, async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.id);
  try {
    const logs = await LevelIncomeLedger.find({ beneficiaryId: userId })
      .populate('sourceUserId', 'fullName email')
      .populate('investmentId', 'plan amount')
      .sort({ processedAt: -1 });
      
    res.json(logs);
  } catch (err) {
    console.error('Fetch referral income logs error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

export default router;
