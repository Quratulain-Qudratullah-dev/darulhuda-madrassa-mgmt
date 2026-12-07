import mongoose from 'mongoose';

const feeInvoiceSchema = new mongoose.Schema(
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
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    month: { type: String, required: true, index: true }, // e.g., "2026-11"
    amount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueDate: { type: String, required: true },
    status: {
      type: String,
      enum: ['PAID', 'UNPAID', 'PARTIAL'],
      default: 'UNPAID',
      index: true,
    },
    paidAt: { type: Date },
    receiptNumber: { type: String, required: true, unique: true },
    paymentMethod: { type: String, default: 'Cash' },
  },
  { timestamps: true }
);

feeInvoiceSchema.index({ madrassaId: 1, month: 1, status: 1 });

export const FeeInvoice =
  mongoose.models.FeeInvoice || mongoose.model('FeeInvoice', feeInvoiceSchema);
export default FeeInvoice;
