import mongoose from 'mongoose';

const { Schema } = mongoose;

const ROILedgerSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  investmentId: { type: Schema.Types.ObjectId, ref: 'Investment', required: true },
  amount: { type: Schema.Types.Decimal128, required: true },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  processedAt: { type: Date, default: Date.now },
});

ROILedgerSchema.index({ investmentId: 1, date: 1 }, { unique: true });

ROILedgerSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.amount) ret.amount = ret.amount.toString();
    return ret;
  }
});

const ROILedger = mongoose.model('ROILedger', ROILedgerSchema);
export default ROILedger;
