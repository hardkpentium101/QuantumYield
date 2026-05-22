import mongoose from 'mongoose';

const { Schema } = mongoose;

const ReferralClosureSchema = new Schema({
  ancestorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  descendantId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  depth: { type: Number, required: true },
});

ReferralClosureSchema.index({ ancestorId: 1, depth: 1 });
ReferralClosureSchema.index({ descendantId: 1 });
ReferralClosureSchema.index({ ancestorId: 1, descendantId: 1 }, { unique: true });

const ReferralClosure = mongoose.model('ReferralClosure', ReferralClosureSchema);
export default ReferralClosure;
