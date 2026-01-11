# Environment Variables Setup

Create a `.env` file in the `backend/` directory with the following variables:

```env
# Server Configuration
NODE_ENV=development
PORT=5000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/repair_crm

# JWT Secrets (CHANGE THESE IN PRODUCTION - Use strong random strings)
JWT_ACCESS_SECRET=your-access-token-secret-change-in-production-min-32-characters
JWT_REFRESH_SECRET=your-refresh-token-secret-change-in-production-min-32-characters

# Security
BCRYPT_ROUNDS=12

# CORS
FRONTEND_URL=http://localhost:5173
DESKTOP_ORIGIN=repair-crm-desktop
```

## Generating Secure JWT Secrets

You can generate secure random strings using:

**On Linux/Mac:**
```bash
openssl rand -hex 32
```

**On Windows (PowerShell):**
```powershell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 64 | % {[char]$_})
```

**Or use Node.js:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use the generated strings for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.
