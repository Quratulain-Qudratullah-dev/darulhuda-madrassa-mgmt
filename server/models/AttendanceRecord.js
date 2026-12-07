import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema(
  {
    madrassaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Madrassa',
      required: true,
      index: true,
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ClassBatch',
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
    },
    date: { type: Date, required: true, default: Date.now, index: true },
    dateKey: { type: String, required: true, index: true }, // YYYY-MM-DD
    status: {
      type: String,
      enum: ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'],
      required: true,
      default: 'PRESENT',
    },
    remarks: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

attendanceSchema.index({ madrassaId: 1, studentId: 1, dateKey: 1 }, { unique: true });
attendanceSchema.index({ madrassaId: 1, classId: 1, dateKey: 1 });

export const AttendanceRecord =
  mongoose.models.AttendanceRecord || mongoose.model('AttendanceRecord', attendanceSchema);
export default AttendanceRecord;
