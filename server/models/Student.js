import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    madrassaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Madrassa',
      required: true,
      index: true,
    },
    rollNumber: { type: String, required: true, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    nameUrdu: { type: String, trim: true },
    fatherName: { type: String, required: true, trim: true },
    fatherNameUrdu: { type: String, trim: true },
    dob: { type: String, required: true },
    gender: { type: String, enum: ['Male', 'Female'], default: 'Male' },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ClassBatch',
      required: true,
      index: true,
    },
    currentTrack: {
      type: String,
      enum: ['HIFZ', 'NAZRA', 'QAIDA'],
      default: 'HIFZ',
    },
    currentPosition: {
      para: { type: Number, min: 1, max: 30, default: 1 },
      surah: { type: Number, min: 1, max: 114, default: 1 },
      ayah: { type: Number, min: 1, default: 1 },
    },
    completedParas: {
      type: [Number],
      default: [],
    },
    monthlyFee: { type: Number, default: 3500 },
    admissionDate: { type: String, required: true },
    streakDays: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

studentSchema.index({ madrassaId: 1, classId: 1, isActive: 1 });
studentSchema.index({ madrassaId: 1, rollNumber: 1 }, { unique: true });

export const Student = mongoose.models.Student || mongoose.model('Student', studentSchema);
export default Student;
