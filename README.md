# Real Estate Management System

A complete Real Estate Management System developed using PHP, MySQL, HTML, CSS, JavaScript, Bootstrap, and Firebase integration.

This project provides a modern property listing platform where users, agents, and admins can manage properties, communicate with customers, and handle real estate operations online.

---

# Project Structure

```txt
project-folder/
│
├── backend/
│   ├── firebase/
│   │   └── config.js
│   ├── .env
│   └── backend files
│
├── frontend/
│   └── frontend files
│
├── index.html
├── README.md
└── .gitignore
```

---

# Main Website Features

## Home Page
- Responsive Hero Banner
- Display all listed properties
- Featured property section
- Search properties easily

## Property Search System
Users can search properties based on:
- Country
- City
- Property Type
  - House
  - Shop
  - Apartment
  - Office
  - Commercial Property
  - Land

---

# Authentication System

## User Authentication
- User Registration
- User Login
- Secure Email & Password Login

## Agent Authentication
- Agent Registration
- Agent Login

## Admin Authentication
- Admin Login

---

# User Dashboard Features

After login, users can:

## Property Management
- Add new properties
- Upload multiple property images
- Add property details
- Assign agents to properties

## Communication System
Customers can directly chat with:
- Property Owner
- Assigned Agent

## Profile Management
- Update profile information
- Manage account details

---

# Agent Dashboard Features

Agents can:

## Assigned Properties
- Manage properties assigned to them

## Client Properties
- Add client properties for sale
- Upload property images and details

## Communication
- Chat with customers
- Chat with property owners

## Profile Management
- Update profile details

---

# Admin Panel Features

Admin has complete control over the system.

## Property Management
- View all listed properties
- Manage property listings

## Country & City Management
- Select which countries are allowed
- Select which cities users can list properties in

## User & Agent Management
- Manage users
- Manage agents

## Staff & Admin Management
- Add new staff
- Add new admins

---

# Technologies Used

- PHP
- MySQL
- HTML5
- CSS3
- Bootstrap
- JavaScript
- Firebase
- Node.js (Backend Services)

---

# Security Features

- Role-Based Authentication
- Secure Login System
- Environment Variables using `.env`
- Firebase Configuration Protection
- Protected Backend Routes

---

# Installation Guide

## Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/real-estate-management-system.git
```

## Install Dependencies

```bash
npm install
```

## Configure Environment Variables

Create `.env` file inside backend folder.

Example:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=real_estate
```

---

# Firebase Configuration

Add Firebase configuration inside:

```txt
backend/firebase/config.js
```

---

# Run Project

## Backend

```bash
cd backend
npm start
```

## Frontend

Open:

```txt
index.html
```

or run with local server.

---

# Future Improvements

- Online Property Booking
- Google Maps Integration
- Payment Gateway
- Push Notifications
- Mobile App
- AI Property Recommendations

---

# Author

Shahzad Ahmad

---