import mongoose from 'mongoose';

const { Schema } = mongoose;

const InvestmentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Schema.Types.Decimal128, required: true },
  plan: { type: String, enum: ['basic', 'standard', 'premium'], required: true },
  dailyRoiRate: { type: Schema.Types.Decimal128, required: true }, // snapshotted at creation
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  totalEarned: { type: Schema.Types.Decimal128, default: () => mongoose.Types.Decimal128.fromString('0.0') },
}, { timestamps: true });

InvestmentSchema.index({ userId: 1, status: 1 });
InvestmentSchema.index({ status: 1, endDate: 1 });

InvestmentSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.amount) ret.amount = ret.amount.toString();
    if (ret.dailyRoiRate) ret.dailyRoiRate = ret.dailyRoiRate.toString();
    if (ret.totalEarned) ret.totalEarned = ret.totalEarned.toString();
    return ret;
  }
});

const Investment = mongoose.model('Investment', InvestmentSchema);
export default Investment;
