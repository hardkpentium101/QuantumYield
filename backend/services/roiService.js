import Investment from '../models/Investment.js';
import User from '../models/User.js';
import ReferralClosure from '../models/ReferralClosure.js';
import ROILedger from '../models/ROILedger.js';
import LevelIncomeLedger from '../models/LevelIncomeLedger.js';

const LEVEL_RATES = { 1: 0.10, 2: 0.05, 3: 0.03, 4: 0.02, 5: 0.01 };

/**
 * Executes daily ROI distribution for a specific date string (YYYY-MM-DD).
 * Credits ROI to users, increments investment earnings, calculates and 
 * credits level commissions to sponsors up to depth 5, and updates expired contracts.
 * 
 * @param {String} dateStr - Date key formatted as "YYYY-MM-DD"
 */
export const runDailyROI = async (dateStr) => {
  // Query active investments that haven't expired before the start of the daily ROI window
  const activeInvestments = await Investment.find({
    status: 'active',
    endDate: { $gte: new Date(dateStr) },
  });

  for (const inv of activeInvestments) {
    const rawRoi = parseFloat(inv.amount.toString()) * parseFloat(inv.dailyRoiRate.toString());
    const roiAmount = parseFloat(rawRoi.toFixed(6));

    // --- ROI credit (idempotent) ---
    try {
      await ROILedger.create({
        userId: inv.userId,
        investmentId: inv._id,
        amount: roiAmount,
        date: dateStr,
      });
    } catch (err) {
      if (err.code === 11000) {
        // Already processed ROI for this investment on this date
        continue;
      }
      throw err;
    }

    // Credit wallet and update investment stats
    await User.findByIdAndUpdate(inv.userId, { $inc: { walletBalance: roiAmount } });
    await Investment.findByIdAndUpdate(inv._id, { $inc: { totalEarned: roiAmount } });

    // --- Level income distribution ---
    const ancestors = await ReferralClosure.find({
      descendantId: inv.userId,
      depth: { $in: Object.keys(LEVEL_RATES).map(Number) },
    });

    for (const row of ancestors) {
      const rawCommission = roiAmount * LEVEL_RATES[row.depth];
      const commission = parseFloat(rawCommission.toFixed(6));

      try {
        await LevelIncomeLedger.create({
          beneficiaryId: row.ancestorId,
          sourceUserId: inv.userId,
          investmentId: inv._id,
          level: row.depth,
          amount: commission,
          date: dateStr,
        });

        // Credit ancestor's wallet
        await User.findByIdAndUpdate(row.ancestorId, { $inc: { walletBalance: commission } });
      } catch (err) {
        if (err.code === 11000) {
          // Already processed level commission for this combination
          continue;
        }
        throw err;
      }
    }

    // Check expiration and mark complete
    if (new Date(inv.endDate) <= new Date(dateStr)) {
      await Investment.findByIdAndUpdate(inv._id, { $set: { status: 'completed' } });
    }
  }
};
