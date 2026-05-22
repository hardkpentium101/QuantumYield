import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Import routers
import authRouter from './routes/auth.js';
import investmentsRouter from './routes/investments.js';
import dashboardRouter from './routes/dashboard.js';
import referralsRouter from './routes/referrals.js';
import adminRouter from './routes/admin.js';

// Import scheduler
import { startScheduler } from './scheduler/dailyROI.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/investment_platform';

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/investments', investmentsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/referrals', referralsRouter);
app.use('/api/admin', adminRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Database Connection & Server Startup
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('[DATABASE] Connected to MongoDB');
    
    // Start Cron Job Scheduler
    startScheduler();

    app.listen(PORT, () => {
      console.log(`[SERVER] Running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('[DATABASE] MongoDB connection error:', err);
    process.exit(1);
  });
