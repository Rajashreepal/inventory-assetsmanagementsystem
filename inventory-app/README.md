# InvenTrack — Inventory & Asset Management System

A full-featured Angular 17 SPA with Bootstrap 5, role-based authentication, and comprehensive inventory management.

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- npm >= 9

### Installation & Run

```bash
# Install dependencies
npm install

# Start dev server
ng serve
# → Open http://localhost:4200
```

### Run Unit Tests

```bash
ng test
```

---

## 🔐 Demo Credentials

| Role    | Email                       | Password     | Access |
|---------|-----------------------------|--------------|--------|
| Admin   | admin@inventrack.com        | admin123     | Full access — all features, delete items |
| Manager | manager@inventrack.com      | manager123   | Add/edit items, stock operations |
| Staff   | staff@inventrack.com        | staff123     | View inventory, stock in/out |

---

## 📁 Project Structure

```
src/app/
├── models/
│   ├── user.model.ts          — User & AuthUser interfaces
│   └── inventory.model.ts     — InventoryItem, StockTransaction, Alert
│
├── services/
│   ├── auth.service.ts        — Login, register, role management
│   ├── auth.service.spec.ts   — Auth unit tests (13 tests)
│   ├── inventory.service.ts   — Core business logic (CRUD + stock ops)
│   └── inventory.service.spec.ts — Inventory unit tests (25 tests)
│
├── guards/
│   └── auth.guard.ts          — authGuard, roleGuard, guestGuard
│
├── components/
│   ├── login/                 — Login page
│   ├── register/              — Registration with role selector
│   ├── navbar/                — Sidebar navigation
│   ├── dashboard/             — Stats, recent transactions, category chart
│   ├── inventory/             — Item list + stock in/out modal
│   ├── inventory-form/        — Add/edit item form
│   └── alerts/                — Low-stock & out-of-stock alerts
│
├── app.component.ts           — Root component
├── app.config.ts              — Routing + app providers
└── styles.css                 — Global CSS (Bootstrap + custom tokens)
```

---

## ✅ Features Implemented

### Authentication & RBAC
- [x] Login with email + password
- [x] Registration with role selection (admin / manager / staff)
- [x] Route guards (authGuard, roleGuard, guestGuard)
- [x] Persistent sessions via localStorage

### Inventory Management
- [x] Add / Edit / Delete items (Admin & Manager only)
- [x] Category, SKU, unit, price, threshold, supplier, location fields
- [x] Search and filter (by name, SKU, category, stock status)
- [x] Live stock value calculation

### Stock Operations
- [x] Stock In — add inventory with reason tracking
- [x] Stock Out — remove inventory with validation (no negative stock)
- [x] Full transaction log (who, when, how much, previous/new qty)

### Low Stock Alerts
- [x] Automatic alert triggering on every stock operation
- [x] Out-of-stock alerts (qty = 0)
- [x] Low-stock alerts (qty ≤ threshold)
- [x] Acknowledge individual or all alerts
- [x] Live badge counter in sidebar

### Dashboard
- [x] Total items, total value, low stock count, out-of-stock count
- [x] Recent 10 transactions
- [x] Category breakdown with progress bars
- [x] Critical items panel

---

## 🧪 Unit Tests

### `inventory.service.spec.ts` — 25 test cases
- Stock update logic (valid/invalid quantities, stock_in/stock_out, edge cases)
- Alert triggering logic (threshold boundary, out-of-stock, mixed items)
- Transaction recording
- Acknowledgement lifecycle
- Unacknowledged count observable

### `auth.service.spec.ts` — 13 test cases
- Login success/failure
- Logout behavior
- Register with duplicate check
- Role checking (hasRole)

---

## 🏗️ Tech Stack

| Technology       | Purpose                    |
|------------------|----------------------------|
| Angular 17       | Framework (standalone components) |
| Bootstrap 5.3    | UI framework               |
| Bootstrap Icons  | Icon set                   |
| RxJS             | Reactive state management  |
| localStorage     | Client-side data persistence |
| Karma + Jasmine  | Unit testing               |

---

## 📊 Hackathon Checklist

- ✅ Add / update inventory items
- ✅ Stock In / Stock Out with validation
- ✅ Low stock alerts with acknowledgement
- ✅ Inventory dashboard with stats
- ✅ Stock update logic — unit tested
- ✅ Alert triggering logic — unit tested
- ✅ Role-based login (admin / manager / staff)
- ✅ Registration page with role selection
- ✅ Angular CLI project structure
- ✅ Bootstrap 5 frontend
