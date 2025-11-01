# 🚀 Quick Start Guide - Ghost Dial

**Get your Ghost Dial application running in 5 minutes!**

---

## 📋 Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud)
- Code editor (VS Code recommended)

---

## ⚡ Quick Setup

### 1. Clone & Navigate
```bash
cd /Users/soumyasumankar/Desktop/PROJECTS/GhostDial/ghostdial
```

### 2. Run Setup Script
```bash
chmod +x setup.sh
./setup.sh
```

This will:
- Check Node.js version
- Install backend dependencies
- Install frontend dependencies
- Create .env files
- Generate Prisma client

### 3. Configure Environment

#### Backend (.env)
```bash
cd backend
nano .env
```

**Minimum required:**
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/ghostdial"
JWT_SECRET="your-secret-key-min-32-chars"
FRONTEND_URL="http://localhost:3000"
```

**Optional (for full features):**
```env
TWILIO_ACCOUNT_SID="your-sid"
TWILIO_AUTH_TOKEN="your-token"
TWILIO_PHONE_NUMBER="+1234567890"

STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PRICE_ID_BASIC="price_..."
```

#### Frontend (.env.local)
```bash
cd ../frontend
nano .env.local
```

```env
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
NEXT_PUBLIC_STRIPE_PUBLIC_KEY="pk_test_..." # Optional
```

### 4. Setup Database
```bash
cd ../backend
npx prisma migrate dev --name init
```

### 5. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
✅ Backend running at: http://localhost:5000

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
✅ Frontend running at: http://localhost:3000

### 6. Visit Application
Open browser: **http://localhost:3000**

---

## 🎯 First Steps

1. **Create Account**
   - Click "Get Started"
   - Fill registration form
   - Login

2. **Add Vehicle**
   - Go to Dashboard
   - Click "Add Vehicle"
   - Enter vehicle details
   - QR code auto-generated

3. **Test QR Scan**
   - Copy QR URL from dashboard
   - Open in new tab
   - See vehicle details
   - (Call feature needs Twilio setup)

---

## 🛠️ Development Commands

### Backend
```bash
npm run dev          # Start dev server
npm start            # Production mode
npm test             # Run tests
npx prisma studio    # Database GUI
npx prisma migrate dev # Create migration
```

### Frontend
```bash
npm run dev          # Start dev server
npm run build        # Production build
npm start            # Serve production
npm run lint         # Lint code
```

---

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Check PostgreSQL is running
psql postgres

# Create database
CREATE DATABASE ghostdial;

# Update DATABASE_URL in .env
```

### Port Already in Use
```bash
# Backend (5000)
lsof -ti:5000 | xargs kill

# Frontend (3000)
lsof -ti:3000 | xargs kill
```

### Prisma Client Error
```bash
cd backend
npx prisma generate
```

### Module Not Found
```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

---

## 📚 Next Steps

- Read full [README.md](../README.md)
- Check [API Documentation](./API.md)
- Review [Deployment Guide](./DEPLOYMENT.md)
- Explore [Project Overview](./PROJECT_OVERVIEW.md)

---

## 🔑 Test Credentials

### Default Admin (Create manually in DB)
```sql
-- Run in Prisma Studio or psql
UPDATE users 
SET is_admin = true 
WHERE email = 'your@email.com';
```

---

## 🌟 Quick Feature Tour

### Landing Page
- 3D rotating car animation
- Feature highlights
- How it works section
- Pricing plans

### Dashboard
- Vehicle management
- QR code display
- Analytics charts
- Call history

### QR Scan Page
- Vehicle details
- Anonymous call button
- Mobile-friendly

---

## 💡 Pro Tips

1. **Use Prisma Studio** for easy database management:
   ```bash
   npx prisma studio
   ```

2. **Enable hot reload** - Both servers auto-reload on changes

3. **Check logs** - Errors appear in terminal

4. **Use browser DevTools** - Network tab for API calls

5. **Test responsiveness** - Toggle device toolbar in browser

---

## 📞 Need Help?

- **Error logs**: Check terminal output
- **Database issues**: `npx prisma studio`
- **API errors**: Check `http://localhost:5000/health`
- **Build errors**: Delete `node_modules` and reinstall

---

## ✅ Checklist

- [ ] Node.js 18+ installed
- [ ] PostgreSQL running
- [ ] Environment variables configured
- [ ] Database migrated
- [ ] Backend running (port 5000)
- [ ] Frontend running (port 3000)
- [ ] Can create account
- [ ] Can add vehicle
- [ ] QR code generated

---

**Happy coding! 🚗💨**

**Created by: Soumya Suman Kar**
