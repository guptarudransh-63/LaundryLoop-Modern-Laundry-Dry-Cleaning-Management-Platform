# LaundryLoop — Modern Laundry & Dry Cleaning Management Platform (MERN)

**LaundryLoop** is a production-grade, full-stack SaaS platform designed to digitize and automate the entire operational lifecycle of laundry and dry-cleaning businesses. From online booking and intelligent pickup slot management to visual garment Kanban pipelines, quality inspection gates, multi-stage order tracking, billing reconciliation, and executive business analytics.

---

## 🌟 Key Features

### 1. Modern Logistics SaaS UI/UX Design
- **Color Palette:** Clean white, soft sky blue (`brand-50` to `brand-600`), deep navy (`navy-900`), and aqua accents.
- **Micro-Interactions:** Smooth transitions, responsive collapsible navigation, toast notifications, skeleton loaders, and empty states.
- **Telemetry Dashboards:** Interactive Recharts charts for daily revenue trends, order volume trends, service demand, and status distributions.
- **1-Click Demo Persona Switcher:** Switch between **Admin**, **Receptionist**, **Laundry Staff**, **Delivery Rider**, and **Customer** with one click directly in the top navigation bar or login screen.

### 2. Multi-Role RBAC (Role-Based Access Control)
- **Admin / Business Owner:** Executive operations dashboard, revenue KPIs, order lifecycle management, pricing engine, employee rosters, billing reconciliation, and CSV reporting.
- **Receptionist / Order Manager:** Customer CRM, manual intake order creation, pickup and delivery scheduling, and invoice issuance.
- **Laundry Staff / Quality Inspector:** Dedicated operator workstation, garment intake barcode/QR scanning, wash/dry/iron stage progression, and quality certification inspection gate.
- **Delivery Personnel:** Mobile-optimized route dashboard, customer direct calling, navigation links, and 4-digit OTP delivery confirmation with Cash-on-Delivery (COD) reconciliation.
- **Customer Portal:** Browse services, place orders, book pickup slots, live stage progress tracking, invoice downloads, online Razorpay test payments, loyalty points, and review submissions.

### 3. Comprehensive Database Models (18 Collections)
- `User`: Secure bcrypt password hashing, roles, session telemetry.
- `Customer`: Unique `CUST-XXXX` IDs, multiple address books, detergent & fabric care preferences, spending metrics.
- `Address`: Geocoded street addresses, landmarks, postal codes, and default designations.
- `Service`: Per-kg and per-item pricing models, turnaround SLAs, express surcharges, and tax rates.
- `Order`: Unique `ORD-XXXX` tracking, 13 lifecycle statuses, itemized costs, GST calculation, express surcharges, and order QR receipts.
- `Garment`: Unique `GRM-XXXX-XX` barcode tracking, stain identification, fabric condition, stage history, and QC certification gate.
- `Pickup`: Dynamic slot capacity allocation (prevents overbooking), recurring schedules, and driver assignments.
- `Delivery`: Route assignment, OTP verification, customer confirmation timestamps, and COD tracking.
- `Staff` & `StaffAssignment`: Department shifts, active order workload, and operator performance ratings.
- `Invoice`: Itemized tax invoices with GSTIN, balance due calculations, and client-side PDF downloads.
- `Payment`: Supports Cash, UPI, Card, and Razorpay test mode transactions.
- `Coupon`: Promotional coupon validation (`WELCOME50`, `FLAT100`, `EXPRESS20`).
- `LoyaltyAccount` & `LoyaltyTransaction`: Points earned per spend, tier progression (Bronze, Silver, Gold, Platinum), and referral codes.
- `Notification`: In-app notification center with read/unread tracking and notification badges.
- `Review`: Post-delivery 5-star rating, service reviews, and administrative responses.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide React, Recharts, Axios, jsPDF, jsPDF-AutoTable.
- **Backend:** Node.js, Express.js, MongoDB, Mongoose ODM, JWT, bcryptjs, QRCode.
- **Payment Gateway:** Razorpay Test Mode integration & cash-on-delivery reconciliation.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (Local mongod instance or MongoDB Atlas connection string)

### 2. Environment Setup
Create a `.env` file inside `server/` (or copy from `.env.example`):
```env
PORT=6100
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27018/laundryloop
JWT_SECRET=laundryloop_super_secret_jwt_key_2026_secure
JWT_EXPIRE=30d
RAZORPAY_KEY_ID=rzp_test_LaundryLoop2026
RAZORPAY_KEY_SECRET=secret_test_key_sample
CLIENT_URL=http://localhost:5179
```

### 3. Installation & Seeding
```bash
# Install backend dependencies
cd server
npm install

# Seed the database with realistic sample records
npm run seed

# Start backend server
npm start
```

In a second terminal window:
```bash
# Install frontend dependencies
cd client
npm install

# Start Vite frontend development server
npm run dev
```

The application will be running at `http://localhost:5179` (or the port Vite prints) and proxies API requests to `http://localhost:6100/api`.

---

## 🔑 Demo Login Credentials

You can use the **1-Click Role Switcher** in the top navigation bar or log in with any of these pre-seeded accounts:

| Role | Email | Password |
|---|---|---|
| **Admin / Business Owner** | `admin@laundryloop.com` | `Admin@123` |
| **Receptionist / Order Desk** | `reception@laundryloop.com` | `Reception@123` |
| **Laundry Staff / Operator** | `staff@laundryloop.com` | `Staff@123` |
| **Quality Inspector** | `qc@laundryloop.com` | `Qc@123` |
| **Delivery Rider** | `driver@laundryloop.com` | `Driver@123` |
| **Customer (John Doe)** | `john.doe@example.com` | `Customer@123` |

---

## 🚢 Deployment Guide

### Deploying Backend to Render
1. Create a **Web Service** on Render and connect your GitHub repository.
2. Root Directory: `server`
3. Build Command: `npm install`
4. Start Command: `node server.js`
5. Configure Environment Variables (`MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `PORT=10000`).

### Deploying Frontend to Vercel
1. Create a project on Vercel and connect your repository.
2. Root Directory: `client`
3. Framework Preset: `Vite`
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Add `VITE_API_URL` environment variable pointing to your deployed Render backend API.

---

## 📜 License
MIT License. Built for LaundryLoop SaaS Operations.
