# Repair CRM System - MVP

Investor-ready MVP for a desktop + web-synced CRM and Product Inventory Management system for an appliance & electrical repair company.

## 🎯 Project Overview

This is a full-stack application designed for managing customers, inventory, and repair jobs. Built with modern technologies and best practices for an investor presentation.

## 🏗️ Architecture

```
[Electron Desktop App]  ←→  [React Web Admin Panel]
              ↓
      [Express Backend API]
              ↓
         [MongoDB]
```

- **One Backend**: Shared API for both desktop and web
- **One Database**: Centralized data storage
- **Two Frontends**: Web admin panel and Electron desktop wrapper

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (Access + Refresh tokens)
- **Security**: Helmet, CORS, Rate Limiting, Input Validation (Zod)
- **Password Hashing**: bcrypt

### Frontend (Web + Desktop)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Custom ShadCN-style components
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Routing**: React Router DOM
- **HTTP Client**: Axios with interceptors

### Desktop
- **Wrapper**: Electron
- **Secure Storage**: electron-store for token storage
- **Auto-login**: Built-in support via secure token storage

## 📦 Project Structure

```
repair-crm-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Database, constants
│   │   ├── modules/          # Feature modules
│   │   │   ├── auth/        # Authentication
│   │   │   ├── customers/   # Customer management
│   │   │   ├── inventory/   # Product inventory
│   │   │   ├── jobs/        # Repair jobs
│   │   │   └── dashboard/   # Dashboard stats
│   │   ├── middlewares/     # Auth, security, validation
│   │   ├── utils/           # Error handling, validation
│   │   ├── scripts/         # Seed script
│   │   └── server.ts        # Main server file
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   ├── ui/          # ShadCN-style UI components
│   │   │   └── layouts/     # Layout components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── contexts/        # React contexts (Auth)
│   │   ├── lib/             # Utilities
│   │   ├── schemas/         # Zod schemas
│   │   └── App.tsx          # Main app component
│   └── package.json
│
├── desktop/
│   ├── src/
│   │   ├── main/            # Electron main process
│   │   └── preload/         # Electron preload script
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** 6+ (local installation or MongoDB Atlas)
- **Git**

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd repair-crm-system
   ```

2. **Install dependencies**

   Install root dependencies (if using workspaces):
   ```bash
   npm install
   ```

   Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

   Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

   Install desktop dependencies:
   ```bash
   cd ../desktop
   npm install
   ```

3. **Configure environment variables**

   Create `backend/.env` file:
   ```env
   # Server Configuration
   NODE_ENV=development
   PORT=5000

   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/repair_crm

   # JWT Secrets (CHANGE THESE IN PRODUCTION)
   JWT_ACCESS_SECRET=your-access-token-secret-change-in-production
   JWT_REFRESH_SECRET=your-refresh-token-secret-change-in-production

   # Security
   BCRYPT_ROUNDS=12

   # CORS
   FRONTEND_URL=http://localhost:5173
   DESKTOP_ORIGIN=repair-crm-desktop
   ```

   Create `frontend/.env` file (optional):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. **Start MongoDB**

   Make sure MongoDB is running locally or update `MONGODB_URI` in `.env` to point to your MongoDB instance.

5. **Seed the database**

   ```bash
   cd backend
   npm run seed
   ```

   This will create:
   - Admin user: `username=admin, password=admin123`
   - Staff user: `username=staff, password=staff123`
   - 20 customers
   - 50 inventory products
   - 15 repair jobs

## 🏃 Running the Application

### Development Mode

#### Option 1: Run Backend + Frontend Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend will run on `http://localhost:5000`

**Terminal 2 - Frontend (Web):**
```bash
cd frontend
npm run dev
```
Frontend will run on `http://localhost:5173`

**Terminal 3 - Desktop (Optional):**
```bash
cd desktop
npm run dev
```

#### Option 2: Use Root Scripts (if configured)

```bash
# Backend
npm run dev:backend

# Frontend
npm run dev:frontend

# Desktop
npm run dev:electron
```

### Production Build

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
# Serve the dist/ folder with a static server
```

**Desktop:**
```bash
cd desktop
npm run build
npm run package  # Creates distributable packages
```

## 📱 Access the Application

### Web Admin Panel
Open your browser and navigate to:
```
http://localhost:5173
```

### Desktop App
Run the Electron app (development):
```bash
cd desktop
npm run dev
```

## 🔐 Login Credentials

**Admin User:**
- Username: `admin`
- Password: `admin123`
- Role: Full access (create, edit, delete)

**Staff User:**
- Username: `staff`
- Password: `staff123`
- Role: Read-only access

## 📋 Features (MVP)

### ✅ Authentication Module
- Secure login with JWT tokens
- Access token (15 minutes) + Refresh token (7 days)
- Token rotation on refresh
- Auto-login support in Electron
- Secure token storage (electron-store for desktop, localStorage for web)

### ✅ User & Role System
- **Admin**: Full CRUD access
- **Staff**: Read-only access
- Role-based API protection
- No UI for role editing (admin seeded only)

### ✅ CRM (Customer Management)
- Create, edit, delete customers
- Search & filter customers
- View repair history per customer
- Customer fields: Name, Phone, Email (optional), Address, Notes

### ✅ Inventory Management
- CRUD operations for products
- Automatic stock status calculation (In stock / Low stock / Out of stock)
- Low stock alerts
- Product fields: Name, Category, SKU, Quantity, Cost/Selling Price, Supplier, Threshold
- Category and status filtering

### ✅ Job / Repair Management
- Create, edit, delete repair jobs
- Status transitions: Received → Diagnosing → Repairing → Completed/Cancelled
- Assign technicians
- Track parts used (linked to inventory)
- Automatic inventory deduction when parts are used
- Job history per customer
- Job ID auto-generation

### ✅ Dashboard Module
- Total customers count
- Active jobs count
- Total inventory value
- Low stock items alert
- Jobs by status (Pie chart + Bar chart)
- Recent jobs list
- Charts using Recharts

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ Input validation with Zod on all endpoints
- ✅ Request sanitization
- ✅ Centralized error handling (no sensitive data in logs)
- ✅ Rate limiting on auth endpoints (5 requests/15min) and API (100 requests/15min)
- ✅ CORS configuration
- ✅ Helmet security headers
- ✅ IDOR prevention (authentication required for all routes except `/auth/login`)
- ✅ Environment variables for secrets
- ✅ Secure token storage in Electron (electron-store)

## 📊 Demo Data

The seed script creates realistic demo data:
- **20 customers** with varied information
- **50 inventory products** across multiple categories (HVAC, Appliances, Electrical)
- **15 repair jobs** with different statuses and assigned technicians

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running: `mongod` or check your MongoDB service
- Verify `MONGODB_URI` in `backend/.env`
- Check MongoDB logs for connection errors

### Port Already in Use
- Backend: Change `PORT` in `backend/.env`
- Frontend: Update `vite.config.ts` server port, then update `FRONTEND_URL` in backend `.env`

### CORS Errors
- Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL
- For Electron, ensure `DESKTOP_ORIGIN` is set correctly

### Build Errors
- Clear `node_modules` and reinstall: `rm -rf node_modules package-lock.json && npm install`
- Check Node.js version (requires 18+)
- Verify TypeScript version compatibility

## 📝 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user (protected)

### Customers
- `GET /api/customers` - Get all customers (protected)
- `GET /api/customers/:id` - Get customer by ID (protected)
- `GET /api/customers/:id/repairs` - Get customer repair history (protected)
- `POST /api/customers` - Create customer (admin only)
- `PUT /api/customers/:id` - Update customer (admin only)
- `DELETE /api/customers/:id` - Delete customer (admin only)

### Products
- `GET /api/products` - Get all products (protected)
- `GET /api/products/low-stock` - Get low stock products (protected)
- `GET /api/products/:id` - Get product by ID (protected)
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)

### Jobs
- `GET /api/jobs` - Get all jobs (protected)
- `GET /api/jobs/:id` - Get job by ID (protected)
- `POST /api/jobs` - Create job (admin only)
- `PUT /api/jobs/:id` - Update job (admin only)
- `PATCH /api/jobs/:id/status` - Update job status (admin only)
- `DELETE /api/jobs/:id` - Delete job (admin only)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics (protected)

## 🎯 MVP Scope

This MVP is designed for **investor presentation only** and includes:

✅ Core features as specified
✅ Realistic demo data
✅ Security best practices
✅ Professional UI/UX
✅ Desktop + Web support

❌ **Not included** (intentionally excluded from MVP):
- Payment processing
- Email/SMS notifications
- External integrations
- Advanced reporting
- Multi-tenancy
- Production deployment configurations

## 📄 License

This project is for demonstration purposes only.

## 🤝 Support

For questions or issues, please refer to the project documentation or contact the development team.

---

**Built with ❤️ for investor presentation**
