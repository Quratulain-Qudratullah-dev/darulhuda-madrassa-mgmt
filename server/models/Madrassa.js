import mongoose from 'mongoose';

const madrassaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    nameUrdu: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logoUrl: { type: String, default: '' },
    address: { type: String, default: '' },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ['PENDING', 'ACTIVE', 'SUSPENDED'],
      default: 'PENDING',
      index: true,
    },
    subscriptionPlan: {
      type: String,
      enum: ['FREE_TRIAL', 'STANDARD', 'ENTERPRISE'],
      default: 'STANDARD',
    },
    whatsappConfig: {
      apiKey: { type: String, default: '' },
      phoneId: { type: String, default: '' },
      isEnabled: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const Madrassa = mongoose.models.Madrassa || mongoose.model('Madrassa', madrassaSchema);
export default Madrassa;
