import mongoose from 'mongoose';

const { Schema } = mongoose;

const LevelIncomeLedgerSchema = new Schema({
  beneficiaryId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  sourceUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  investmentId: { type: Schema.Types.ObjectId, ref: 'Investment', required: true },
  level: { type: Number, required: true }, // 1-5
  amount: { type: Schema.Types.Decimal128, required: true },
  date: { type: String, required: true }, // "YYYY-MM-DD"
  processedAt: { type: Date, default: Date.now },
});

LevelIncomeLedgerSchema.index({ investmentId: 1, date: 1, beneficiaryId: 1 }, { unique: true });

LevelIncomeLedgerSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.amount) ret.amount = ret.amount.toString();
    return ret;
  }
});

const LevelIncomeLedger = mongoose.model('LevelIncomeLedger', LevelIncomeLedgerSchema);
export default LevelIncomeLedger;
