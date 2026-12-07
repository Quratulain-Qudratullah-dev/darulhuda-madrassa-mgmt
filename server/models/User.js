import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    madrassaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Madrassa',
      default: null,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    nameUrdu: { type: String, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['SUPER_ADMIN', 'MADRASSA_ADMIN', 'TEACHER', 'PARENT', 'PUBLIC_LEARNER'],
      required: true,
      index: true,
    },
    languagePref: {
      type: String,
      enum: ['ur', 'en', 'ar'],
      default: 'en',
    },
    avatarUrl: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
    teacherMeta: {
      qualification: { type: String, default: '' },
      specialization: { type: String, default: 'Hifz-ul-Quran' },
      monthlySalary: { type: Number, default: 0 },
      joiningDate: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

userSchema.index({ madrassaId: 1, role: 1 });

export const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
