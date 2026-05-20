# Hospital Management System

A complete Hospital Management and Centralized Patient Health Record System developed using Node.js, Express.js, Firebase Realtime Database, HTML5, CSS3, JavaScript, and Bootstrap.

This system allows Admins, Doctors, Labs, and Patients to securely manage medical records, prescriptions, reports, and patient information through a role-based dashboard system.

---

# Project Structure

```txt
cloud-patient-record-system/
│
├── backend/
│   ├── middleware/
│   ├── routes/
│   ├── firebase/
│   │   └── config.js
│   ├── .env
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── admin/
│   ├── auth/
│   ├── doctor/
│   ├── lab/
│   ├── patient/
│   └── assets/
│
├── index.html
├── README.md
└── .gitignore
```

---

# Main Features

## Authentication System
- Secure Login & Registration
- Role-Based Access Control (RBAC)
- Password Hashing using bcrypt
- Session Management

---

# Admin Panel Features

Admin has complete system control.

## Admin Management
- Add new admins
- Manage admin accounts

## Doctor Management
- Add and manage doctors

## Lab Management
- Add and manage labs

## Approval System
- Approve pending user accounts

## Dashboard
- View complete hospital statistics
- Monitor system activities

---

# Doctor Panel Features

Doctors can:

## Patient Management
- View patient details
- Access patient medical history

## Prescription System
- Add prescriptions
- Manage diagnoses and medicines

## QR Scanner
- Scan patient QR codes
- Instantly access patient records

## Profile Management
- Update doctor profile

---

# Lab Panel Features

Labs can:

## Upload Reports
- Upload patient medical reports
- Manage lab records

## Dashboard
- View uploaded reports
- Manage patient test records

## Profile Management
- Update lab profile

---

# Patient Panel Features

Patients can:

## View Medical Records
- Access prescriptions
- Access lab reports
- View complete health records

## QR Code System
- Generate and download QR code

## Profile Management
- Update personal information

---

# QR Code & Record System

The system includes a QR-based patient identification system.

## Features
- QR Code Scanning
- Instant Patient Lookup
- Secure Medical Record Access
- Fast Report Retrieval

---

# Security Features

- Password Hashing using bcrypt
- Firebase Secure Data Storage
- Role-Based Authentication
- Protected Backend APIs
- Environment Variable Protection

---

# Technologies Used

## Frontend
- HTML5
- CSS3
- JavaScript
- Bootstrap

## Backend
- Node.js
- Express.js

## Database
- Firebase Realtime Database

## Security
- bcrypt.js
- JWT Authentication

---

# Installation Guide

## Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/Hospital-management-system.git
```

---

# Install Backend Dependencies

```bash
cd backend
npm install
```

---

# Configure Environment Variables

Create `.env` file inside backend folder.

Example:

```env
PORT=5000
JWT_SECRET=your_secret_key
FIREBASE_DATABASE_URL=your_database_url
```

---

# Firebase Configuration

Add Firebase credentials inside:

```txt
backend/firebase/config.js
```

---

# Run Backend Server

```bash
npm start
```

---

# Run Frontend

Open:

```txt
index.html
```

or run using Live Server.

---

# Future Improvements

- Video Consultation
- Online Appointment Booking
- AI Disease Prediction
- SMS & Email Notifications
- Mobile Application
- Payment Integration

---

# Author

Shahzad Ahmad

---
