import mongoose from 'mongoose';

const classSchema = new mongoose.Schema(
  {
    madrassaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Madrassa',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    nameUrdu: { type: String, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    type: {
      type: String,
      enum: ['HIFZ', 'NAZRA', 'QAIDA'],
      default: 'HIFZ',
      index: true,
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    schedule: { type: String, default: 'Fajr - Asr (06:00 AM - 04:00 PM)' },
    roomNumber: { type: String, default: 'Main Hall' },
    capacity: { type: Number, default: 25 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

classSchema.index({ madrassaId: 1, type: 1 });

export const ClassBatch = mongoose.models.ClassBatch || mongoose.model('ClassBatch', classSchema);
export default ClassBatch;
