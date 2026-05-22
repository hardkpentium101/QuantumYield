import mongoose from 'mongoose';
import crypto from 'crypto';

const { Schema } = mongoose;

export function generateReferralCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  const bytes = crypto.randomBytes(8);
  for (let i = 0; i < 8; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}

const UserSchema = new Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // bcrypt hash
  referralCode: { type: String, required: true, unique: true, default: generateReferralCode },
  referredBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  walletBalance: { type: Schema.Types.Decimal128, default: () => mongoose.Types.Decimal128.fromString('0.0') },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Ensure virtuals or JSON conversions show decimals as strings/numbers
UserSchema.set('toJSON', {
  transform: (doc, ret) => {
    if (ret.walletBalance) {
      ret.walletBalance = ret.walletBalance.toString();
    }
    delete ret.password; // Do not leak passwords
    return ret;
  }
});

const User = mongoose.model('User', UserSchema);
export default User;
