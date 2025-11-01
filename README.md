# 🚗 Ghost Dial - Anonymous Vehicle Contact System

**Created by: Soumya Suman Kar**

A production-ready full-stack web application that enables anonymous communication between vehicle owners and people who need to contact them. Solve parking conflicts without compromising privacy.

![Ghost Dial](https://img.shields.io/badge/Status-Production%20Ready-green)
![License](https://img.shields.io/badge/License-MIT-blue)
![Node](https://img.shields.io/badge/Node-v18+-green)
![Next.js](https://img.shields.io/badge/Next.js-16.0-black)

---

## 🌟 Overview

Ghost Dial revolutionizes how people contact vehicle owners in parking situations. By generating a unique QR code linked to your vehicle, anyone can call you through a proxy number - keeping both parties completely anonymous.

### The Problem
People often park irresponsibly, blocking driveways or taking up spaces. Traditionally, they leave phone numbers on dashboards, which:
- ❌ Compromises privacy
- ❌ Risks number misuse
- ❌ Exposes personal information

### The Solution
Ghost Dial provides:
- ✅ **Complete Anonymity** - No phone numbers revealed
- ✅ **Instant Connection** - Scan QR, call immediately
- ✅ **Call Masking** - Twilio proxy system
- ✅ **Analytics Dashboard** - Track all interactions
- ✅ **Premium Features** - Custom QR codes, lifetime access

---

## 🎯 Key Features

### For Vehicle Owners
- 🔐 Secure authentication (JWT-based)
- 📱 Multiple vehicle management
- 🎨 QR code generation (free & premium)
- 📊 Real-time analytics dashboard
- 📈 Call history & statistics
- 🔔 SMS/Email notifications
- 💳 Stripe payment integration

### For Callers
- 📷 Simple QR code scanning
- 📞 Anonymous calling via Twilio
- 🚫 No personal data exposed
- ⚡ Instant connection
- 📱 Mobile-friendly interface

### For Administrators
- 👥 User management
- 💰 Payment tracking
- 📊 System-wide analytics
- 🔍 Audit logs
- 🚫 QR code revocation

---

## 🏗️ Tech Stack

### Backend
- **Runtime**: Node.js v18+
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT + bcrypt
- **Calling**: Twilio Voice API
- **Payments**: Stripe API
- **QR Generation**: qrcode library
- **Validation**: express-validator
- **Security**: Helmet, CORS, Rate Limiting

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **3D Graphics**: React Three Fiber
- **Animations**: Framer Motion
- **State**: Zustand
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast

### DevOps
- **Frontend Hosting**: Vercel
- **Backend Hosting**: Render / Railway / AWS
- **Database**: Neon / Supabase
- **Version Control**: Git

---

## 📁 Project Structure

```
ghostdial/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma           # Database schema
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js         # Prisma client
│   │   │   └── index.js            # Environment config
│   │   ├── controllers/
│   │   │   ├── authController.js   # Authentication logic
│   │   │   ├── vehicleController.js # Vehicle management
│   │   │   ├── callController.js   # Call handling
│   │   │   ├── paymentController.js # Payment processing
│   │   │   ├── analyticsController.js # Analytics
│   │   │   └── adminController.js  # Admin functions
│   │   ├── middleware/
│   │   │   ├── auth.js             # JWT authentication
│   │   │   ├── errorHandler.js     # Global error handler
│   │   │   ├── rateLimiter.js      # Rate limiting
│   │   │   └── validator.js        # Request validation
│   │   ├── routes/
│   │   │   ├── auth.routes.js      # Auth endpoints
│   │   │   ├── vehicle.routes.js   # Vehicle endpoints
│   │   │   ├── call.routes.js      # Call endpoints
│   │   │   ├── payment.routes.js   # Payment endpoints
│   │   │   ├── analytics.routes.js # Analytics endpoints
│   │   │   ├── admin.routes.js     # Admin endpoints
│   │   │   └── index.js            # Route aggregator
│   │   ├── services/
│   │   │   ├── twilioService.js    # Twilio integration
│   │   │   └── stripeService.js    # Stripe integration
│   │   ├── utils/
│   │   │   ├── encryption.js       # Data encryption
│   │   │   └── qrCode.js           # QR generation
│   │   └── server.js               # Express app entry
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── frontend/
│   ├── app/
│   │   ├── auth/
│   │   │   ├── login/page.tsx      # Login page
│   │   │   └── register/page.tsx   # Register page
│   │   ├── dashboard/page.tsx      # User dashboard
│   │   ├── scan/[qrId]/page.tsx    # QR scan page
│   │   ├── pricing/page.tsx        # Pricing page
│   │   ├── admin/page.tsx          # Admin panel
│   │   ├── layout.tsx              # Root layout
│   │   ├── page.tsx                # Landing page
│   │   └── globals.css             # Global styles
│   ├── components/
│   │   ├── Navbar.tsx              # Navigation bar
│   │   ├── Car3D.tsx               # 3D car model
│   │   └── (other components)
│   ├── lib/
│   │   ├── api.ts                  # API client
│   │   ├── store.ts                # Zustand store
│   │   └── utils.ts                # Utility functions
│   ├── .env.local.example
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   ├── package.json
│   └── tsconfig.json
│
└── docs/
    ├── API.md                      # API documentation
    ├── DEPLOYMENT.md               # Deployment guide
    └── SECURITY.md                 # Security policy
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18 or higher
- PostgreSQL database
- Twilio account (for calling)
- Stripe account (for payments)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
```bash
cd ghostdial/backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/ghostdial"
JWT_SECRET=your-secret-key
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890
STRIPE_SECRET_KEY=sk_test_...
```

4. **Run database migrations**
```bash
npx prisma migrate dev
npx prisma generate
```

5. **Start development server**
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd ghostdial/frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_test_...
```

4. **Start development server**
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

---

## 📊 Database Schema

### Core Models

#### Users
- Authentication & profile management
- Multiple vehicles per user
- Admin privileges support

#### Vehicles
- Vehicle details (plate, model, color)
- One QR code per vehicle
- Activation status

#### QR Codes
- Unique identifier
- Twilio proxy mapping
- Plan type (FREE/BASIC/PREMIUM/LIFETIME)
- Scan statistics

#### Calls
- Call history
- Duration tracking
- Status monitoring
- IP logging

#### Payments
- Stripe integration
- Transaction history
- Subscription management

#### Analytics
- Event tracking
- Geolocation data
- User behavior insights

---

## 🔐 Security Features

- ✅ **End-to-End Encryption** - Phone numbers encrypted at rest
- ✅ **JWT Authentication** - Secure token-based auth
- ✅ **Rate Limiting** - Prevent abuse
- ✅ **CORS Protection** - Cross-origin safety
- ✅ **Input Validation** - Prevent injection attacks
- ✅ **Helmet.js** - HTTP header security
- ✅ **Twilio Proxy** - No number exposure
- ✅ **Audit Logging** - Track all admin actions

---

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/register        Register new user
POST   /api/auth/login           Login user
POST   /api/auth/logout          Logout user
GET    /api/auth/profile         Get user profile
PATCH  /api/auth/profile         Update profile
POST   /api/auth/change-password Change password
```

### Vehicles
```
GET    /api/vehicles             Get all vehicles
POST   /api/vehicles             Register vehicle
GET    /api/vehicles/:id         Get vehicle details
PATCH  /api/vehicles/:id         Update vehicle
DELETE /api/vehicles/:id         Delete vehicle
PATCH  /api/vehicles/:id/toggle-qr Toggle QR status
```

### Calls
```
GET    /api/calls/scan/:qrId     Scan QR code
POST   /api/calls/initiate/:qrId Initiate call
GET    /api/calls/history/:vehicleId Call history
POST   /api/calls/webhook/voice  Twilio voice webhook
POST   /api/calls/webhook/status Twilio status webhook
```

### Payments
```
POST   /api/payments/create-session Create checkout
GET    /api/payments/history     Payment history
GET    /api/payments/verify/:sessionId Verify payment
POST   /api/payments/webhook     Stripe webhook
```

### Analytics
```
GET    /api/analytics/dashboard  Dashboard stats
GET    /api/analytics/vehicle/:id Vehicle analytics
```

### Admin
```
GET    /api/admin/users          Get all users
GET    /api/admin/stats          System statistics
PATCH  /api/admin/users/:id/toggle Toggle user status
PATCH  /api/admin/qr/:id/revoke  Revoke QR code
GET    /api/admin/audit-logs     Audit logs
```

---

## 🎨 Frontend Pages

### Public Pages
- `/` - Landing page with 3D car animation
- `/pricing` - Pricing plans
- `/auth/login` - User login
- `/auth/register` - User registration
- `/scan/[qrId]` - QR scan & call interface

### Protected Pages
- `/dashboard` - User dashboard
- `/dashboard/vehicles` - Vehicle management
- `/dashboard/analytics` - Analytics
- `/dashboard/settings` - User settings

### Admin Pages
- `/admin` - Admin dashboard
- `/admin/users` - User management
- `/admin/payments` - Payment tracking
- `/admin/logs` - Audit logs

---

## 💳 Pricing Plans

| Feature | Free | Basic | Premium | Lifetime |
|---------|------|-------|---------|----------|
| QR Codes | 1 | 3 | Unlimited | Unlimited |
| Call History | 7 days | 30 days | 1 year | Forever |
| Analytics | Basic | Advanced | Advanced | Advanced |
| Custom Design | ❌ | ❌ | ✅ | ✅ |
| Priority Support | ❌ | ✅ | ✅ | ✅ |
| Price | $0 | $9.99/mo | $19.99/mo | $49.99 one-time |

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

---

## 🚢 Deployment

### Backend (Render/Railway)
1. Create new web service
2. Connect GitHub repository
3. Set environment variables
4. Deploy from `ghostdial/backend`

### Frontend (Vercel)
1. Import project from GitHub
2. Set root directory to `ghostdial/frontend`
3. Add environment variables
4. Deploy

### Database (Neon/Supabase)
1. Create PostgreSQL database
2. Copy connection string
3. Update `DATABASE_URL`
4. Run migrations

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Soumya Suman Kar**

- Sole creator and developer of Ghost Dial
- Full-stack engineer passionate about privacy-first solutions

---

## 🙏 Acknowledgments

- Twilio for call masking API
- Stripe for payment processing
- React Three Fiber for 3D graphics
- Next.js team for amazing framework
- Open-source community

---

## 📞 Support

For issues or questions:
- Open a GitHub issue
- Email: support@ghostdial.app
- Documentation: [docs.ghostdial.app]

---

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core authentication
- ✅ QR generation
- ✅ Anonymous calling
- ✅ Payment integration
- ✅ Analytics dashboard

### Phase 2 (Q2 2025)
- [ ] Mobile app (React Native)
- [ ] SMS messaging support
- [ ] Multi-language support
- [ ] Voice messages
- [ ] Advanced analytics

### Phase 3 (Q3 2025)
- [ ] AI-powered spam detection
- [ ] Custom domains
- [ ] White-label solution
- [ ] Enterprise features
- [ ] API for third-party integration

---

**Built with ❤️ by Soumya Suman Kar**
