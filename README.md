# Dar-ul-Huda — Comprehensive Quran & Madrassa Management System (HifzTracker)

A complete, responsive full-stack web application for managing an Islamic Madrassa & Hifz-ul-Quran Academy, inspired by the clean, minimalist Emerald Green, Gold, and White aesthetic of `hifztracker.com`.

## Tech Stack
- **Frontend:** React 18 (Vite), Tailwind CSS, Lucide Icons, Bilingual/Trilingual (`English LTR` ↔ `اردو RTL` ↔ `العربية RTL`) with **Amiri / Scheherazade New (Uthmani)** and **Noto Nastaliq Urdu** typography.
- **Backend:** Node.js, Express.js, MongoDB (Mongoose ODM with high-throughput compound indexes + automatic in-memory datastore fallback).
- **External Integrations:**
  - **AlQuran.cloud API (`https://api.alquran.cloud/v1`)** for Uthmani Quran script, Urdu/English translations, and Qari audio recitations (`Mishary Rashid Alafasy`, `Mahmoud Khalil Al-Husary`, `Abdul Basit`, `El-Minshawi`).
  - **WhatsApp Business Cloud API (`server/services/whatsappService.js`)** for automated daily Sabq, Sabqi, Manzil, and Attendance notifications in English & Urdu.

---

## Core Modules Included
1. **Hifz Tracking Module (`client/src/components/TeacherSabqView.jsx`)**
   - **Sabq (New Lesson):** Surah selector (all 114 Surahs), Start/End Ayah, Lines Memorized, Mistake Counter (`Tajweed Errors`, `Memorization Slips`, `Harakat Errors`), and Grading (`A+`, `A`, `B`, `C`, `Need Improvement`).
   - **Sabqi (Recent Revision):** 5–15 days window, Surah & Ayah range, Mistake counter, and Grade.
   - **Manzil (Old Revision):** Juz/Para 1–30 selector, Portion (`Full Juz`, `Half Juz`, `Quarter Juz`), Mistake counter, and Grade.
   - **Automated WhatsApp Report Toggle:** Dispatches instant bilingual report to parents upon saving.
2. **Class & Attendance Management (`TeacherSabqView.jsx` & `ParentDashboardView.jsx`)**
   - One-tap daily attendance marking (`Present`, `Late`, `Leave`, `Absent`), real-time percentage calculation, and a **Monthly Calendar View** for parents.
3. **Interactive Quran Portal (`client/src/components/QuranPortalView.jsx`)**
   - Live Uthmani Arabic script with side-by-side or stacked Urdu (`Noto Nastaliq Urdu`) & English translations, Qari audio playback, and **Hifz Repeat Loop (`1x`, `3x`, `5x`)** for home memorization practice.
4. **Super Admin / Principal Dashboard (`client/src/components/AdminDashboardView.jsx`)**
   - Student Registration & Profile Management, Teacher (Ustad) Payroll & Halqa Assignment, Monthly Fee Voucher generation, and Revenue/Attendance analytics.
5. **Notifications & Scalable Database Schema (`client/src/components/WhatsappAndSchemaView.jsx`)**
   - Live WhatsApp Business API outbox and interactive MongoDB/Mongoose schema inspector.

---

## Quick Start

```bash
# 1. Start the Backend API Server (Port 5000)
npm run dev:server

# 2. Start the React + Vite Frontend (Port 5173)
npm run dev:client
```
