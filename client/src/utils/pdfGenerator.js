import { jsPDF } from 'jspdf';
import { SURAHS } from '../data/quranMetadata';

export function generateFeeReceiptPDF({ invoice, student, madrassa }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
  const mName = madrassa?.name || 'Dar-ul-Huda Islamic Academy';

  // Emerald Header Bar
  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, 148, 32, 'F');
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(1.2);
  doc.line(0, 32, 148, 32);

  doc.setTextColor(251, 191, 36);
  doc.setFontSize(14);
  doc.text(mName.toUpperCase(), 74, 14, { align: 'center' });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text('OFFICIAL FEE PAYMENT RECEIPT / VOUCHER', 74, 22, { align: 'center' });
  doc.text(madrassa?.phone || '', 74, 27, { align: 'center' });

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  let y = 45;
  const rows = [
    ['Receipt Number:', invoice.receiptNumber],
    ['Billing Month:', invoice.month],
    ['Student Name:', student?.name || invoice.studentName || 'Student'],
    ['Roll Number:', student?.rollNumber || invoice.rollNumber || '-'],
    ['Due Date:', invoice.dueDate],
    ['Total Billed:', `PKR ${Number(invoice.amount).toLocaleString()}`],
    ['Amount Paid:', `PKR ${Number(invoice.paidAmount).toLocaleString()}`],
    ['Payment Status:', invoice.status],
    ['Payment Method:', invoice.paymentMethod || 'Cash'],
  ];

  rows.forEach(([label, val]) => {
    doc.setFont(undefined, 'bold');
    doc.text(label, 14, y);
    doc.setFont(undefined, 'normal');
    doc.text(String(val), 68, y);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(14, y + 2, 134, y + 2);
    y += 10;
  });

  // Status Stamp
  doc.setFillColor(invoice.status === 'PAID' ? 16 : 245, invoice.status === 'PAID' ? 185 : 158, invoice.status === 'PAID' ? 129 : 11);
  doc.roundedRect(92, 142, 42, 12, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont(undefined, 'bold');
  doc.text(invoice.status, 113, 150, { align: 'center' });

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.setFont(undefined, 'normal');
  doc.text('Generated electronically by HifzTracker SaaS Portal', 74, 195, { align: 'center' });

  doc.save(`${invoice.receiptNumber}.pdf`);
}

export function generateHifzCertificatePDF({ student, madrassa }) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const mName = madrassa?.name || 'Dar-ul-Huda Islamic Academy';
  const completedCount = student?.completedParas?.length || 0;
  const isFullHafiz = completedCount >= 30;

  // Outer Emerald & Gold Border
  doc.setFillColor(248, 250, 249);
  doc.rect(0, 0, 297, 210, 'F');
  doc.setDrawColor(6, 78, 59);
  doc.setLineWidth(4);
  doc.rect(10, 10, 277, 190);
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(1.2);
  doc.rect(15, 15, 267, 180);

  // Header
  doc.setTextColor(6, 78, 59);
  doc.setFontSize(22);
  doc.setFont(undefined, 'bold');
  doc.text(mName.toUpperCase(), 148.5, 38, { align: 'center' });

  doc.setTextColor(217, 119, 6);
  doc.setFontSize(13);
  doc.text(
    isFullHafiz
      ? 'CERTIFICATE OF COMPLETION — HAFIZ-UL-QURAN (30/30 PARAS)'
      : `CERTIFICATE OF QURAN MEMORIZATION (${completedCount}/30 PARAS COMPLETED)`,
    148.5,
    50,
    { align: 'center' }
  );

  doc.setTextColor(71, 85, 105);
  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text('This is to certify with great honor and gratitude to Allah (SWT) that', 148.5, 72, {
    align: 'center',
  });

  doc.setTextColor(6, 78, 59);
  doc.setFontSize(28);
  doc.setFont(undefined, 'bold');
  doc.text(student?.name || 'Student Name', 148.5, 92, { align: 'center' });

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(13);
  doc.setFont(undefined, 'normal');
  doc.text(
    `Son/Daughter of ${student?.fatherName || ''}  •  Roll No: ${student?.rollNumber || ''}`,
    148.5,
    104,
    { align: 'center' }
  );

  doc.setFontSize(12);
  doc.text(
    isFullHafiz
      ? 'has successfully completed the memorization of the entire Holy Quran with Tajweed and Manzil mastery.'
      : `has successfully memorized ${completedCount} Juz (Paras) of the Holy Quran with verified Tajweed accuracy.`,
    148.5,
    122,
    { align: 'center' }
  );

  doc.setTextColor(217, 119, 6);
  doc.setFontSize(11);
  doc.text(
    `Completed Paras: ${student?.completedParas?.join(', ') || 'In Progress'}`,
    148.5,
    136,
    { align: 'center', maxWidth: 220 }
  );

  // Signatures
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.5);
  doc.line(40, 170, 105, 170);
  doc.line(192, 170, 257, 170);
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.text('Ustad / Class Teacher', 72.5, 177, { align: 'center' });
  doc.text('Mohtamim / Principal', 224.5, 177, { align: 'center' });

  doc.save(`${student?.rollNumber || 'hifz'}_certificate.pdf`);
}

export function generateProgressReportPDF({ student, madrassa, logs }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(251, 191, 36);
  doc.setFontSize(16);
  doc.text(madrassa?.name || 'Dar-ul-Huda Academy', 105, 13, { align: 'center' });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text('STUDENT HIFZ & ATTENDANCE PROGRESS REPORT', 105, 21, { align: 'center' });

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text(`Student: ${student?.name} (${student?.rollNumber})`, 14, 40);
  doc.text(`Guardian: ${student?.fatherName}`, 14, 47);
  doc.text(`Completed Paras: ${student?.completedParas?.length || 0} / 30`, 130, 40);
  doc.text(`Consistency Streak: ${student?.streakDays || 0} Days`, 130, 47);

  let y = 62;
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y - 6, 182, 8, 'F');
  doc.setFontSize(9);
  doc.setFont(undefined, 'bold');
  doc.text('Date', 16, y);
  doc.text('Sabq (New Lesson)', 44, y);
  doc.text('Sabqi', 108, y);
  doc.text('Manzil', 140, y);
  doc.text('Grade / Status', 168, y);

  y += 9;
  doc.setFont(undefined, 'normal');
  (logs || []).slice(0, 20).forEach((l) => {
    const surahName = SURAHS.find((s) => s.number === l.sabq?.surahStart)?.name || `Surah ${l.sabq?.surahStart}`;
    doc.text(l.dateKey || '', 16, y);
    doc.text(`${surahName} (${l.sabq?.ayahStart}-${l.sabq?.ayahEnd})`, 44, y);
    doc.text(`Para ${l.sabqi?.para || '-'}`, 108, y);
    doc.text(`Para ${l.manzil?.para || '-'} (${l.manzil?.portion || ''})`, 140, y);
    doc.text(`${l.sabq?.grade} / ${l.sabq?.status}`, 168, y);
    y += 8;
  });

  doc.save(`${student?.rollNumber || 'student'}_progress_report.pdf`);
}
