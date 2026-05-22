import cron from 'node-cron';
import { runDailyROI } from '../services/roiService.js';

export const startScheduler = () => {
  // Runs at 00:00 UTC every day
  cron.schedule('0 0 * * *', async () => {
    const dateStr = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
    console.log(`[CRON] Auto-triggering daily ROI for ${dateStr}`);
    try {
      await runDailyROI(dateStr);
      console.log(`[CRON] Daily ROI completed successfully.`);
    } catch (err) {
      console.error(`[CRON] Daily ROI failed:`, err);
    }
  }, { timezone: 'UTC' });

  console.log('[SCHEDULER] Daily ROI scheduler initialized (00:00 UTC)');
};
