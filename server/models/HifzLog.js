import mongoose from 'mongoose';

const mistakesSchema = new mongoose.Schema(
  {
    atkan: { type: Number, default: 0, min: 0 },
    tajweed: { type: Number, default: 0, min: 0 },
    harakat: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const hifzLogSchema = new mongoose.Schema(
  {
    madrassaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Madrassa',
      required: true,
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    teacherId: {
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
    date: { type: Date, required: true, default: Date.now, index: true },
    dateKey: { type: String, required: true, index: true },
    mode: {
      type: String,
      enum: ['HIFZ', 'NAZRA', 'QAIDA'],
      default: 'HIFZ',
    },
    sabq: {
      para: { type: Number, min: 1, max: 30, default: 1 },
      surahStart: { type: Number, min: 1, max: 114, default: 1 },
      ayahStart: { type: Number, min: 1, default: 1 },
      surahEnd: { type: Number, min: 1, max: 114, default: 1 },
      ayahEnd: { type: Number, min: 1, default: 10 },
      linesCount: { type: Number, min: 0, default: 15 },
      mistakes: { type: mistakesSchema, default: () => ({}) },
      status: { type: String, enum: ['PASS', 'REPEAT', 'NOT_HEARD'], default: 'PASS' },
      grade: { type: String, default: 'A' },
    },
    sabqi: {
      para: { type: Number, min: 1, max: 30, default: 1 },
      surah: { type: Number, min: 1, max: 114, default: 1 },
      ayahStart: { type: Number, min: 1, default: 1 },
      ayahEnd: { type: Number, min: 1, default: 25 },
      daysWindow: { type: Number, min: 5, max: 15, default: 7 },
      details: { type: String, default: '' },
      mistakes: { type: mistakesSchema, default: () => ({}) },
      status: { type: String, enum: ['PASS', 'REPEAT', 'NOT_HEARD'], default: 'PASS' },
      grade: { type: String, default: 'A' },
    },
    manzil: {
      para: { type: Number, min: 1, max: 30, default: 1 },
      portion: { type: String, enum: ['FULL', 'HALF', 'QUARTER'], default: 'FULL' },
      mistakes: { type: mistakesSchema, default: () => ({}) },
      status: { type: String, enum: ['PASS', 'REPEAT', 'NOT_HEARD'], default: 'PASS' },
      grade: { type: String, default: 'A' },
    },
    teacherRemarks: { type: String, trim: true, default: '' },
    teacherRemarksUrdu: { type: String, trim: true, default: '' },
    voiceNoteUrl: { type: String, default: '' },
    notificationSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

hifzLogSchema.index({ madrassaId: 1, studentId: 1, dateKey: -1 }, { unique: true });
hifzLogSchema.index({ madrassaId: 1, classId: 1, dateKey: -1 });

export const HifzLog = mongoose.models.HifzLog || mongoose.model('HifzLog', hifzLogSchema);
export default HifzLog;
