# 🍔 FoodDash — Full-Stack Food Delivery Platform

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-v18%2F19-61dafb.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-v4.19-000000.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248.svg)](https://www.mongodb.com/)
[![Vite](https://img.shields.io/badge/Vite-v5%2F7-646CFF.svg)](https://vitejs.dev/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-010101.svg)](https://socket.io/)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-008CDD.svg)](https://stripe.com/)

**FoodDash** is a feature-rich, full-stack food ordering and delivery management system designed for seamless interactions between **Customers**, **Restaurant Owners (Sellers)**, and **Platform Administrators**. It features real-time order updates via Socket.IO, online payment processing via Stripe, role-based authentication, menu & restaurant management, cart & checkout systems, coupon discounts, and customer reviews.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Architecture & Modules](#-architecture--modules)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Directory Structure](#-project-directory-structure)
- [Prerequisites](#-prerequisites)
- [Environment Variables Setup](#-environment-variables-setup)
- [Installation & Running Locally](#-installation--running-locally)
- [Database Seeding & Default Admin](#-database-seeding--default-admin)
- [API Endpoints Summary](#-api-endpoints-summary)
- [Real-Time WebSocket Events](#-real-time-websocket-events)

---

## 🎯 Overview

The platform consists of four decoupled sub-applications:
1. **Backend API (`backend`)**: Express.js REST API server with Socket.IO real-time event broadcasting and MongoDB integration.
2. **Customer Web App (`frontend`)**: React application for users to explore restaurants, order dishes, apply coupons, pay online/COD, and track orders.
3. **Seller / Provider Portal (`seller`)**: React dashboard for restaurant owners to manage dishes, update stock, process incoming orders, and track status.
4. **Admin Dashboard (`admin`)**: React management portal for system admins to approve restaurants, manage users, food items, categories, coupons, and system-wide orders.

---

## 🚀 Key Features

### 🛒 Customer App (`frontend`)
- **Browse & Search**: Filter dishes by category, rating, price, and cuisine type.
- **Cart & Checkout**: Add items, apply discount coupons, select delivery address, and proceed to checkout.
- **Payment Options**: Secure credit card payments via Stripe or Cash on Delivery (COD).
- **Real-Time Order Tracking**: Dynamic status updates via Socket.IO (e.g., *Food Processing*, *Out for Delivery*, *Delivered*).
- **User Authentication**: Secure JWT-based registration and login.
- **Ratings & Reviews**: Leave feedback and reviews for ordered dishes and restaurants.

### 🏪 Seller / Restaurant Owner Portal (`seller`)
- **Menu Management**: Add, update, or remove dishes with custom image uploads and stock availability toggles.
- **Order Processing**: View real-time incoming orders with instant Socket.IO notifications.
- **Status Updates**: Advance order statuses sequentially from *Preparing* to *Out for Delivery*.
- **Restaurant Details**: Manage restaurant details and profile information.

### 🛡️ Admin Dashboard (`admin`)
- **Restaurant Approval**: Approve or manage vendor/restaurant applications.
- **Global Food & Category Control**: Create, update, or remove food categories and global menu items.
- **Coupon Management**: Create promotional coupon codes with expiration dates and discount rates.
- **User Management**: View registered platform users and manage user roles.
- **Platform Analytics & Orders**: System-wide view of all placed orders and platform metrics.

### ⚡ Backend API & Socket Server (`backend`)
- **JWT Auth & Authorization**: Role-based access control (`Customer`, `Seller`/`Owner`, `Admin`).
- **File Storage**: Static image uploads via Multer.
- **Real-time WebSockets**: Socket.IO connection handling for live order tracking rooms.
- **Stripe Integration**: Secure payment intents and checkout session processing.

---

## 🛠️ Tech Stack

| Domain | Technologies Used |
| :--- | :--- |
| **Backend** | Node.js, Express.js, Socket.IO, Mongoose, MongoDB, Multer, Stripe SDK, JWT, BcryptJS |
| **Frontend Applications** | React (v18/v19), Vite, React Router DOM (v6/v7), Axios, Socket.IO Client, Stripe React SDK, React Toastify |
| **Styling** | Custom CSS / CSS Modules |
| **Tooling & Build** | Nodemon, ESLint, Vite |

---

## 📂 Project Directory Structure

```text
Food Web/
├── backend/                  # Node.js + Express API & Socket.IO server
│   ├── config/               # MongoDB connection setup
│   ├── middleware/           # Authentication & authorization middlewares
│   ├── models/               # Mongoose schemas (User, Food, Order, Restaurant, Category, etc.)
│   ├── routes/               # API route definitions (auth, food, orders, cart, etc.)
│   ├── uploads/              # Uploaded dish & restaurant images
│   ├── utils/                # Utility helpers
│   ├── index.js              # Server entry point & Socket.IO initialization
│   ├── seed.js               # Database seeding script
│   └── package.json
│
├── frontend/                 # Customer Facing React Application
│   ├── public/               # Static web assets
│   ├── src/                  # React components, pages, context, and assets
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── seller/                   # Restaurant Owner / Provider Portal
│   ├── public/               # Static assets
│   ├── src/                  # Restaurant management dashboards & order managers
│   ├── vite.config.js
│   └── package.json
│
├── admin/                    # Admin Management Dashboard
│   ├── public/               # Static assets
│   ├── src/                  # Admin management pages & platform controls
│   ├── vite.config.js
│   └── package.json
│
└── README.md                 # Project Documentation
```

---

## 📋 Prerequisites

Before running the application, make sure you have the following installed on your system:
- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)
- **MongoDB** (Local instance running at `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI)

---

## ⚙️ Environment Variables Setup

Create a `.env` file inside the `backend/` directory:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/fooddash
JWT_SECRET=your_jwt_secret_key_here
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
```

*(Optional)* If frontend services rely on custom environment variables, configure `.env` files in `frontend/`, `seller/`, or `admin/` using the `VITE_` prefix (e.g. `VITE_API_URL=http://localhost:3000`).

---

## 💻 Installation & Running Locally

Follow these steps to get all services up and running:

### 1️⃣ Start the Backend Server

```bash
cd backend
npm install
npm run dev
```
The backend API server will run on `http://localhost:3000`.

### 2️⃣ Seed the Database (Required for First Run)

To populate the database with initial categories, restaurants, food dishes, and a default admin user, run:

```bash
cd backend
node seed.js
```

### 3️⃣ Start the Customer App (`frontend`)

Open a new terminal tab:

```bash
cd frontend
npm install
npm run dev
```
Access the customer web application at `http://localhost:5173`.

### 4️⃣ Start the Seller Portal (`seller`)

Open a new terminal tab:

```bash
cd seller
npm install
npm run dev
```
Access the restaurant owner app at the port indicated by Vite (e.g. `http://localhost:5174`).

### 5️⃣ Start the Admin Dashboard (`admin`)

Open a new terminal tab:

```bash
cd admin
npm install
npm run dev
```
Access the admin portal at the port indicated by Vite (e.g. `http://localhost:5175`).

---

## 🔑 Database Seeding & Default Credentials

Running `node seed.js` creates sample categories, food items, restaurants, and sets up a default administrator account:

- **Admin Email**: `admin@fooddash.com`
- **Admin Password**: `admin123`

---

## 📡 API Endpoints Summary

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user | Public |
| `POST` | `/api/auth/login` | Authenticate user & receive JWT token | Public |
| `GET` | `/api/food/list` | Fetch list of food items | Public |
| `POST` | `/api/food/add` | Add a new food item | Seller / Admin |
| `GET` | `/api/restaurants` | Fetch approved restaurants | Public |
| `POST` | `/api/orders/place` | Place a new order (Stripe / COD) | Authenticated User |
| `GET` | `/api/orders/userorders` | Fetch user order history | Authenticated User |
| `GET` | `/api/orders/list` | Fetch all system orders | Admin / Seller |
| `POST` | `/api/orders/status` | Update order delivery status | Seller / Admin |
| `GET` | `/api/category/list` | Fetch all food categories | Public |
| `POST` | `/api/coupon/apply` | Validate and apply discount coupon | Authenticated User |
| `GET` | `/api/reviews/:foodId` | Fetch dish reviews | Public |

---

## 🔌 Real-Time WebSocket Events

**Socket.IO Connection**: `http://localhost:3000`

- `joinOrder`: Client joins a specific order room (`orderId`).
- `orderStatusUpdated`: Broadcast event sent when an order status changes (e.g. `Food Processing` -> `Out for Delivery`).

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
