# Quick Start Guide

Get the Repair CRM System up and running in 5 minutes!

## Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] MongoDB 6+ installed and running (or MongoDB Atlas account)
- [ ] Git installed

## Installation Steps

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install

# Desktop (optional)
cd ../desktop
npm install
```

### 2. Setup Environment

Create `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/repair_crm
JWT_ACCESS_SECRET=your-access-token-secret-change-in-production
JWT_REFRESH_SECRET=your-refresh-token-secret-change-in-production
BCRYPT_ROUNDS=12
FRONTEND_URL=http://localhost:5173
DESKTOP_ORIGIN=repair-crm-desktop
```

**Quick JWT Secret Generator:**
```bash
# Linux/Mac
openssl rand -hex 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Start MongoDB

Make sure MongoDB is running:
```bash
# Linux/Mac
mongod

# Or use your MongoDB service manager
# Windows: Check MongoDB service is running
```

### 4. Seed Database

```bash
cd backend
npm run seed
```

This creates:
- Admin user (admin/admin123)
- Staff user (staff/staff123)
- 20 customers
- 50 products
- 15 jobs

### 5. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
✅ Backend running on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
✅ Frontend running on http://localhost:5173

**Terminal 3 - Desktop (Optional):**
```bash
cd desktop
npm run dev
```

### 6. Access the App

Open your browser and go to:
**http://localhost:5173**

Login with:
- **Username:** `admin`
- **Password:** `admin123`

## What You'll See

1. **Dashboard** - Overview with charts and statistics
2. **Customers** - Manage customer database
3. **Inventory** - Track products and stock levels
4. **Jobs** - Manage repair jobs and track progress

## Troubleshooting

### MongoDB Connection Failed
- Check MongoDB is running: `mongod --version`
- Verify `MONGODB_URI` in `backend/.env`
- Check MongoDB logs

### Port Already in Use
- Backend port 5000: Change `PORT` in `backend/.env`
- Frontend port 5173: Update `vite.config.ts` and `backend/.env` FRONTEND_URL

### Module Not Found Errors
- Delete `node_modules` and reinstall: `rm -rf node_modules package-lock.json && npm install`
- Check Node.js version: `node --version` (needs 18+)

### Build Errors
- Clear TypeScript cache: `rm -rf dist tsconfig.tsbuildinfo`
- Check TypeScript version matches package.json

## Next Steps

- Explore the dashboard and charts
- Add/edit customers and products
- Create repair jobs
- Test role-based access (login as staff vs admin)
- Check the README.md for full documentation

## Demo Credentials

**Admin (Full Access):**
- Username: `admin`
- Password: `admin123`

**Staff (Read-Only):**
- Username: `staff`
- Password: `staff123`

---

**That's it! You're ready to demo the MVP. 🚀**
