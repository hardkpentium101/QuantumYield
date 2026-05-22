import express from 'express';
import { runDailyROI } from '../services/roiService.js';

const router = express.Router();

// POST /api/admin/run-roi - Trigger daily ROI calculations for testing
router.post('/run-roi', async (req, res) => {
  const { dateStr } = req.body;
  
  // Validate format (YYYY-MM-DD)
  const targetDateStr = dateStr || new Date().toISOString().slice(0, 10);
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  
  if (!dateRegex.test(targetDateStr)) {
    return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD' });
  }

  try {
    console.log(`[ADMIN API] Manually running daily ROI for ${targetDateStr}`);
    await runDailyROI(targetDateStr);
    res.json({ message: `Daily ROI executed successfully for ${targetDateStr}` });
  } catch (err) {
    console.error(`[ADMIN API] ROI execution failed for ${targetDateStr}:`, err);
    res.status(500).json({ message: 'Failed to run daily ROI calculations', error: err.message });
  }
});

export default router;
