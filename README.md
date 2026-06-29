# 👑 Crown Stores Retail Management System (CSRMS)

A full-stack web application for managing retail operations across multiple branches, built with Node.js, Express, MongoDB, and EJS.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [User Accounts](#user-accounts)
- [System Modules](#system-modules)
- [Database Collections](#database-collections)
- [Security](#security)
- [Pages & Routes](#pages--routes)
- [Known Bugs Fixed](#known-bugs-fixed)
- [Color Palette](#color-palette)
- [Future Improvements](#future-improvements)

---

## Overview

CSRMS replaces manual retail processes with a structured, role-aware digital platform. It covers everything from product and inventory management to sales transactions, cashier balancing, and reporting — all enforced through a three-tier role system with real MongoDB persistence.

---

## Features

- **Role-Based Access Control** — Three distinct roles enforced server-side with `requireRole()` middleware
- **Real MongoDB Database** — Mongoose schemas with type validation, required fields, and references
- **bcrypt Password Hashing** — Passwords never stored as plain text; hashed via pre-save hook
- **Session Management** — 8-hour session timeout with automatic expiry on logout
- **Branch Isolation** — Managers and Sales Agents only see their own branch data
- **Automatic Stock Management** — Stock increases on procurement, decreases on every completed sale
- **VAT Calculation** — 15% VAT automatically calculated on every transaction
- **Low-Stock Notifications** — Automatic alerts when stock falls at or below reorder level
- **Printable Receipts** — Clean receipt layout with full VAT and item breakdown
- **Stock Adjustments** — Manual stock correction with reason logging
- **Password Reset System** — Staff submit reset requests; manager resets password directly
- **Change Password** — Any logged-in user can change their own password

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Templating | EJS (Embedded JavaScript) |
| Styling | Custom CSS (no external framework) |
| Auth | express-session + bcryptjs |

---

## Project Structure

```
CSRMS/
│
├── server.js                   ← Main server — all routes and middleware
├── package.json                ← Project dependencies
├── seed.js                     ← Populates MongoDB with initial data
├── seedUsers.js                ← Seeds users only (alternative)
├── updateUsers.js              ← Updates existing user names/usernames
│
├── models/                     ← Mongoose schemas
│   ├── User.js                 ← Users with bcrypt password hashing
│   ├── Category.js             ← Product categories
│   ← Product.js                ← Products with stock and pricing
│   ├── Procurement.js          ← Supplier purchase records
│   ├── Sale.js                 ← Completed sales transactions
│   ├── StockAdjustment.js      ← Manual stock adjustment logs
│   └── PasswordRequest.js      ← Password reset requests from staff
│
├── views/                      ← EJS template files
│   ├── partials/
│   │   └── sidebar.ejs         ← Shared sidebar included in every page
│   ├── login.ejs               ← Login page
│   ├── forgot-password.ejs     ← Password reset request form
│   ├── change-password.ejs     ← Change own password
│   ├── password-requests.ejs   ← Admin view of reset requests
│   ├── dashboard.ejs           ← Role-specific dashboard
│   ├── categories.ejs          ← Category management
│   ├── products.ejs            ← Product management
│   ├── inventory.ejs           ← Stock levels and procurement
│   ├── sales.ejs               ← Point of sale
│   ├── receipt.ejs             ← Printable receipt
│   ├── cashier.ejs             ← Cashier balancing
│   ├── reports.ejs             ← Reports and analytics
│   └── notifications.ejs       ← Stock alerts
│
└── public/
    └── css/
        └── style.css           ← All styling (20 organized sections)
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally

### Installation

```bash
# 1. Navigate to the project folder
cd CSRMS

# 2. Install all dependencies
npm install

# 3. Seed the database with initial data
node seed.js

# 4. Start the server
node server.js
```

### Open in Browser

```
http://localhost:3000
```

> **Note:** Make sure MongoDB is running before starting the server.
> If you get a connection timeout error, start MongoDB manually:
> ```
> mongod --dbpath "C:\data\db"
> ```

---

## User Accounts

| Full Name | Username | Password | Role |
|---|---|---|---|
| Mohammed Yasir | `mohammed` | `1234` | Director |
| Mazin Ahmed | `mazin` | `1234` | Branch Manager |
| Malik Hassan | `malik` | `1234` | Sales Agent |

> Passwords are hashed with bcrypt on seed. Plain text is never stored.

---

## System Modules

| # | Module | Description | Access |
|---|---|---|---|
| 1 | Authentication | Login, logout, password change, session timeout | All |
| 2 | Dashboard | Role-specific KPIs, alerts, summaries | All (role-specific) |
| 3 | Category Management | Create, edit, activate, deactivate categories | Manager, Director |
| 4 | Product Management | Full CRUD with pricing, barcode, stock level | Manager, Director |
| 5 | Price Management | Update cost and selling price per product | Manager |
| 6 | Procurement Management | Record supplier deliveries, auto-increase stock | Manager, Director |
| 7 | Inventory Management | View stock levels, adjust with reason logging | Manager, Director |
| 8 | Sales Management | Cart-based POS with real-time stock validation | Sales Agent, Manager |
| 9 | Cashier Balancing | Daily cash vs system total reconciliation | Manager, Director |
| 10 | Receipt Management | Auto-generated receipt with 15% VAT breakdown | All |
| 11 | Reports & Analytics | Sales, inventory, procurement, cashier reports | Manager, Director |
| 12 | Notifications | Automatic low-stock and out-of-stock alerts | All |

---

## Database Collections

### Users
```
name, username, password (bcrypt hash), role, branch, active, timestamps
```

### Categories
```
name, description, active, timestamps
```

### Products
```
name, categoryId (ref → Category), costPrice, sellPrice, stock,
reorderLevel, barcode (unique), active, branch, timestamps
```

### Procurements
```
productId (ref → Product), supplier, quantity, cost, managerId (ref → User), timestamps
```

### Sales
```
agentId (ref → User), agentName (snapshot), items[], subtotal, vat, total, timestamps
```
> Items store: productId, name (name is snapshotted at time of sale to preserve history), qty, price

### StockAdjustments
```
productId (ref → Product), quantity, reason, managerId (ref → User), timestamps
```

### PasswordRequests
```
username, message, status (pending / resolved), timestamps
```

---

## Security

### Password Hashing
Passwords are hashed with **bcrypt** (salt factor 10) via a Mongoose pre-save hook. The hook runs automatically before every `.save()` — plain text is never stored or logged.

```js
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
```

### Role-Based Access Control
Every sensitive route is protected with `requireRole()` middleware on the server. Hiding UI elements alone is not the security layer — the server always enforces role independently.

```js
// Only managers can add products
app.post('/products/add', requireRole('manager'), async (req, res) => { ... });
```

### Session Management
Sessions expire after **8 hours** via `cookie.maxAge`. Destroyed on logout. Stored server-side via express-session.

### Branch Isolation
The `branchFilter` middleware scopes all database queries to the logged-in user's branch. Directors bypass the filter and see all branches company-wide.

### Password Reset Flow
1. Staff member opens `/forgot-password` and submits their username
2. Request is saved as a `PasswordRequest` document in MongoDB
3. Manager opens `/admin/password-requests` and sets a new password directly
4. Staff member logs in with the new temporary password
5. Staff member changes their password from the Change Password page

---

## Pages & Routes

| Method | Route | Description | Access |
|---|---|---|---|
| GET | `/login` | Login page | Public |
| POST | `/login` | Authenticate user | Public |
| GET | `/logout` | Destroy session and redirect | Logged in |
| GET | `/forgot-password` | Password reset request form | Public |
| POST | `/forgot-password` | Submit reset request | Public |
| GET | `/change-password` | Change own password form | All roles |
| POST | `/change-password` | Update own password | All roles |
| GET | `/admin/password-requests` | View pending reset requests | Manager, Director |
| POST | `/admin/reset-password/:id` | Reset staff password | Manager, Director |
| GET | `/dashboard` | Role-specific dashboard | All roles |
| GET | `/categories` | List all categories | Manager, Director |
| POST | `/categories/add` | Add new category | Manager |
| POST | `/categories/edit/:id` | Edit category | Manager |
| POST | `/categories/toggle/:id` | Activate or deactivate | Manager |
| GET | `/products` | List all products | Manager, Director |
| POST | `/products/add` | Add new product | Manager |
| POST | `/products/edit/:id` | Edit product details | Manager |
| POST | `/products/toggle/:id` | Activate or deactivate | Manager |
| POST | `/products/price/:id` | Update cost and selling price | Manager |
| GET | `/inventory` | Stock levels and procurement history | Manager, Director |
| POST | `/inventory/procure` | Record new procurement | Manager |
| POST | `/inventory/adjust` | Manual stock adjustment | Manager |
| GET | `/sales` | Point of sale — new transaction | Sales Agent, Manager |
| POST | `/sales/add-to-cart` | Add item to cart | Sales Agent, Manager |
| POST | `/sales/remove/:productId` | Remove item from cart | Sales Agent, Manager |
| POST | `/sales/checkout` | Complete sale and reduce stock | Sales Agent, Manager |
| GET | `/receipt/:id` | View and print receipt | All roles |
| GET | `/cashier` | Cashier balancing overview | Manager, Director |
| POST | `/cashier/approve/:agentId` | Approve daily balance | Manager |
| GET | `/reports` | Full reports and analytics | Manager, Director |
| GET | `/notifications` | Stock alerts | All roles |

---

## Known Bugs Fixed

| # | Bug | Fix |
|---|---|---|
| 1 | `Cannot find module 'express'` | Ran `npm install` |
| 2 | `EADDRINUSE :::3000` | Killed existing Node process with `taskkill /F /IM node.exe` |
| 3 | MongoDB connection timeout | Started MongoDB service manually |
| 4 | `next is not a function` in bcrypt hook | Removed `next` parameter from async pre-save hook |
| 5 | `branches is not defined` in dashboard | Passed `branches: []` from updated route |
| 6 | `Cannot POST /cashier/approve/unknown` | Changed `s.agentId?._id?.toString()` to `s.agentId?.toString()` |
| 7 | `cashSubmitted.toFixed is not a function` | Added `cashSubmitted: 0` to agentMap and incremented correctly |
| 8 | `Failed to lookup view "barcodes"` | Created the missing `views/barcodes.ejs` file |
| 9 | `Procurment.js` typo — module not found | Renamed file to `Procurement.js` |
| 10 | Reports and cashier showing empty | No MongoDB sales recorded yet — completed a real sale first |
| 11 | `s.id` vs `s._id` mismatch | Used `s._id` consistently for MongoDB ObjectId |
| 12 | `s.date` not found on Sale documents | Replaced with `new Date(s.createdAt).toLocaleDateString()` |
| 13 | CSS `var()` broken in inline EJS style | Replaced with actual hex color values |
| 14 | No barcode uniqueness enforcement | Added `Product.findOne({ barcode })` check before saving |
| 15 | Cart shared between users | Moved cart to `req.session.cart` for per-user isolation |

---

## Color Palette

| Name | Hex | Usage |
|---|---|---|
| Crown Blue | `#1B2B4B` | Sidebar, primary buttons, headers |
| Crown Mid | `#2D4373` | Sidebar hover, secondary accents |
| Gold | `#C8952A` | Active nav item, highlights |
| Gold Light | `#F0C55A` | Brand text on dark backgrounds |
| Background | `#F4F6FA` | Page background |
| Surface | `#FFFFFF` | Cards and panels |
| Green | `#1A7D5A` | Success, in-stock, approved |
| Red | `#C0392B` | Errors, out-of-stock, danger |
| Amber | `#B45309` | Warnings, low-stock, pending |
| Blue | `#1D5FA8` | Info states, branch pill |

---

## Future Improvements

- [ ] Connect to MongoDB Atlas (cloud hosting)
- [ ] PDF receipt download via PDFKit
- [ ] Multi-branch analytics charts for Director
- [ ] Barcode scanner hardware integration for Sales page
- [ ] Mobile-responsive layout
- [ ] Email OTP for password reset

---

> **Course:** Web Development — Final Project
> **System:** Crown Stores Retail Management System (CSRMS)
> **Stack:** Node.js · Express · MongoDB · Mongoose · EJS · bcrypt
