# Gearnix — Esports & Gaming Gear E-Commerce Platform

A production-ready full-stack gaming e-commerce web application with full client-server separation, featuring React 19, Vite, Express, MySQL 9.5 Stored Procedures, JWT Authentication, RBAC Admin Controls, and simulated Razorpay payments.

---

## 📁 Project Architecture

```
Gearnix/
├── frontend/                   # Frontend (React 19 + Vite)
│   ├── public/                 # Static storefront images & banners
│   ├── src/
│   │   ├── admin/              # Admin Hub (Dashboard, Categories, Products, Orders, Users, Blogs, SubAdmins)
│   │   ├── components/         # Reusable UI components (Header, Footer, Overlays, Modals)
│   │   ├── context/            # Cart & Wishlist Context Providers
│   │   ├── data/               # Catalog datasets & default specs
│   │   ├── hooks/              # Custom interaction & utility hooks
│   │   ├── pages/              # Storefront views (Home, Shop, Product Detail, Blogs, Auth)
│   │   ├── services/           # Centralized API service (JWT auto-injection)
│   │   ├── utils/              # Price formatters & calculation helpers
│   │   ├── App.jsx             # Main routing configuration
│   │   ├── index.css           # Global design system & theme variables
│   │   └── main.jsx            # React root entry point
│   ├── index.html              # HTML shell & SEO metadata
│   ├── package.json            # Client dependencies & scripts
│   └── vite.config.js          # Vite config with /api reverse proxy to Express
│
├── backend/                    # Backend (Node.js + Express + MySQL)
│   ├── config/
│   │   └── db.js               # MySQL connection pool & executeSP helper
│   ├── controllers/            # Business logic handlers
│   │   ├── authController.js   # User register/login & Admin JWT auth
│   │   ├── categoryController.js # Category operations
│   │   ├── productController.js  # Product catalog operations
│   │   ├── blogController.js     # Esports blogs & news
│   │   ├── orderController.js    # Checkout & Razorpay payment processing
│   │   ├── userController.js     # Customer directory & account status
│   │   ├── subAdminController.js # Sub-Admins & RBAC permissions matrix
│   │   └── dashboardController.js# Real-time KPI analytics
│   ├── middleware/             # Guards & error interception
│   │   ├── authMiddleware.js   # JWT token verification & RBAC checkPermission
│   │   └── errorMiddleware.js  # 404 router & global exception handler
│   ├── routes/                 # Express REST route modules
│   │   ├── authRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── productRoutes.js
│   │   ├── blogRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── userRoutes.js
│   │   ├── subAdminRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── index.js            # Central API router (/api/...)
│   ├── database/
│   │   ├── schema_and_procedures.sql # MySQL tables & stored procedures DDL
│   │   └── init_db.js          # Automated database bootstrapper
│   ├── .env                    # DB credentials & JWT secret
│   ├── package.json            # Server dependencies
│   └── server.js               # Clean server entry point
│
├── package.json                # Root orchestration & concurrently scripts
├── .gitignore                  # Environment & dependency ignore rules
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
# Install root, client, and server dependencies
npm run install:all
```

### 2. Configure Database (.env)
Copy `backend/.env.example` to `backend/.env`, then provide unique secrets and your database credentials:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=root1234
DB_NAME=gearnix_db
DB_PORT=3307
JWT_SECRET=generate_a_long_random_secret
ADMIN_EMAIL=admin@gearnix.com
ADMIN_PASSWORD=use_a_strong_unique_password
```

### 3. Initialize MySQL Schema & Procedures
```bash
npm run db:init
```

### 4. Run Automated Backend Test Suite
```bash
npm test
```

### 5. Run Both Client & Server Concurrently
```bash
# Starts both frontend (port 5173) and backend (port 5000) together!
npm run dev
```

Or run them individually:
```bash
# Frontend only
npm run dev:frontend

# Backend only
npm run dev:backend
```

---

## 🌐 Endpoints & Ports

- **Storefront App**: `http://localhost:5173`
- **Admin Control Hub**: `http://localhost:5173/admin/login`
- **Backend API**: `http://localhost:5000/api`
- **API Health**: `http://localhost:5000/api/health`
