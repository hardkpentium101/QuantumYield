import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Investment from '../models/Investment.js';
import ROILedger from '../models/ROILedger.js';
import LevelIncomeLedger from '../models/LevelIncomeLedger.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.id);
  const todayStr = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

  try {
    const [user, investments, roiStats, levelStats, roiHistory, levelHistory] = await Promise.all([
      User.findById(userId, 'fullName email referralCode walletBalance'),
      Investment.find({ userId }).sort({ createdAt: -1 }),
      ROILedger.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            totalROI: { $sum: '$amount' },
            todayROI: {
              $sum: {
                $cond: [{ $eq: ['$date', todayStr] }, '$amount', 0]
              }
            }
          }
        }
      ]),
      LevelIncomeLedger.aggregate([
        { $match: { beneficiaryId: userId } },
        { $group: { _id: '$level', total: { $sum: '$amount' } } }
      ]),
      ROILedger.aggregate([
        { $match: { userId } },
        { $group: { _id: '$date', amount: { $sum: '$amount' } } },
        { $sort: { _id: -1 } },
        { $limit: 30 }
      ]),
      LevelIncomeLedger.aggregate([
        { $match: { beneficiaryId: userId } },
        { $group: { _id: '$date', amount: { $sum: '$amount' } } },
        { $sort: { _id: -1 } },
        { $limit: 30 }
      ])
    ]);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Process statistics
    const stats = {
      walletBalance: parseFloat(user.walletBalance.toString()),
      totalROI: roiStats[0] ? parseFloat(roiStats[0].totalROI.toString()) : 0.0,
      todayROI: roiStats[0] ? parseFloat(roiStats[0].todayROI.toString()) : 0.0,
      totalLevelIncome: levelStats.reduce((sum, item) => sum + parseFloat(item.total.toString()), 0.0),
    };

    // Process level income breakdowns dynamically
    const levelIncomeBreakdown = {};
    levelStats.forEach(item => {
      levelIncomeBreakdown[item._id] = parseFloat(item.total.toString());
    });

    // Merge chart histories (merge by date, sort chronological)
    const chartMap = new Map();
    
    roiHistory.forEach(item => {
      chartMap.set(item._id, { date: item._id, roi: parseFloat(item.amount.toString()), levelIncome: 0 });
    });

    levelHistory.forEach(item => {
      const existing = chartMap.get(item._id);
      if (existing) {
        existing.levelIncome = parseFloat(item.amount.toString());
      } else {
        chartMap.set(item._id, { date: item._id, roi: 0, levelIncome: parseFloat(item.amount.toString()) });
      }
    });

    const chartData = Array.from(chartMap.values())
      .sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      user,
      stats,
      levelIncomeBreakdown,
      investments,
      chartData
    });
  } catch (err) {
    console.error('Dashboard aggregation error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

export default router;
