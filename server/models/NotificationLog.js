import mongoose from 'mongoose';

const notificationLogSchema = new mongoose.Schema(
  {
    madrassaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Madrassa',
      index: true,
    },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', index: true },
    recipientPhone: { type: String, required: true },
    recipientName: { type: String, default: '' },
    notificationType: {
      type: String,
      enum: ['Daily Sabq Report', 'Attendance Alert', 'Fee Reminder', 'Weekly Progress Report'],
      required: true,
    },
    messageBodyEn: { type: String },
    messageBodyUr: { type: String },
    deliveryStatus: { type: String, default: 'Delivered' },
    whatsappMessageId: { type: String },
    sentAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const NotificationLog =
  mongoose.models.NotificationLog || mongoose.model('NotificationLog', notificationLogSchema);
export default NotificationLog;
