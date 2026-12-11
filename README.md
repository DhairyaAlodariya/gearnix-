# Gearnix

> A full-stack gaming e-commerce platform with a customer storefront, protected admin dashboard, MySQL-backed catalog, and Razorpay checkout flow.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)

## Highlights

- Customer storefront with product catalog, cart, wishlist, product reviews, blogs, and order history.
- Protected admin hub for products, categories, orders, users, blogs, payments, and sub-admin permissions.
- Cookie-based JWT sessions, role-based access control, rate limiting, input validation, and protected order ownership.
- Razorpay payment verification and Cash on Delivery support.
- MySQL schema, stored procedures, seed data, and a database bootstrap script.

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router, Bootstrap |
| Backend | Node.js, Express, JWT, bcrypt |
| Database | MySQL with stored procedures |
| Payments | Razorpay |
| Tooling | npm, concurrently, oxlint, Prettier |

## Project Structure

```text
Gearnix/
├── frontend/                 # React + Vite customer and admin application
│   ├── public/               # Images and static assets
│   └── src/
│       ├── admin/            # Admin layout, state, and pages
│       ├── components/       # Reusable storefront UI
│       ├── context/          # Cart and wishlist state
│       ├── pages/            # Storefront routes
│       └── services/         # API client
├── backend/                  # Express + MySQL API
│   ├── controllers/          # Business logic
│   ├── database/             # Schema, procedures, and initializer
│   ├── middleware/           # Auth, errors, and rate limiting
│   ├── routes/               # API route modules
│   └── tests/                # Backend integration tests
├── package.json              # Root scripts
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- MySQL 8 or newer
- A Razorpay test account for online payment testing

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure the backend

Copy the example environment file and fill in local credentials:

```powershell
Copy-Item backend\.env.example backend\.env
```

Required values in `backend/.env`:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=gearnix_db
JWT_SECRET=use_a_long_random_secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=use_a_strong_unique_password
RAZORPAY_KEY_ID=your_test_key_id
RAZORPAY_KEY_SECRET=your_test_key_secret
```

> Never commit `backend/.env`. It is ignored by Git.

### 3. Initialize the database

```bash
npm run db:init
```

This creates the database tables, stored procedures, and seed data.

### 4. Run the app

```bash
npm run dev
```

| Service | URL |
| --- | --- |
| Storefront | http://localhost:5173 |
| Admin dashboard | http://localhost:5173/admin/login |
| API | http://localhost:5000/api |
| Health check | http://localhost:5000/api/health |

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Starts frontend and backend together |
| `npm run dev:frontend` | Starts only the Vite frontend |
| `npm run dev:backend` | Starts only the Express backend |
| `npm run db:init` | Initializes the MySQL schema and procedures |
| `npm test` | Runs the backend test suite |
| `npm run build` | Builds the frontend for production |

## API Areas

| Prefix | Purpose |
| --- | --- |
| `/api/auth` | Customer registration, login, profile, password reset |
| `/api/products` | Product catalog and reviews |
| `/api/categories` | Product categories |
| `/api/blogs` | Blog content |
| `/api/orders` | Checkout, payments, and customer orders |
| `/api/admin` | Protected administration APIs |

## Quality and Security

- Authentication uses `HttpOnly` JWT cookies.
- Admin and customer routes use separate authorization checks.
- Order creation locks and validates stock within a database transaction.
- Sensitive endpoints are rate-limited and inputs are validated.
- The API has automated tests for RBAC, payment signatures, database procedures, password reset, and order ownership.

## License

This project is intended for educational and portfolio use.
