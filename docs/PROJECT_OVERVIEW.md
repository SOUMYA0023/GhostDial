# 🎯 Ghost Dial - Project Overview

**Created by: Soumya Suman Kar**  
**Version**: 1.0.0  
**Status**: Production Ready  
**License**: MIT

---

## Executive Summary

Ghost Dial is a full-stack web application that revolutionizes how people contact vehicle owners in parking situations. By leveraging QR codes and Twilio's proxy calling system, it enables completely anonymous communication while maintaining privacy for both parties.

**Problem Solved**: Traditional methods of leaving phone numbers on vehicle dashboards expose personal information and create privacy risks.

**Solution Provided**: Unique QR codes linked to vehicles that enable instant, anonymous calling through a proxy number system.

---

## 🏗️ Architecture Overview

### System Design

```
┌─────────────────┐
│   User Device   │
│   (Scanner)     │
└────────┬────────┘
         │
         ↓ Scans QR Code
┌─────────────────┐
│  Next.js        │
│  Frontend       │◄────── Static Assets (Vercel CDN)
│  (Vercel)       │
└────────┬────────┘
         │
         ↓ API Calls (HTTPS)
┌─────────────────┐
│  Express.js     │
│  Backend        │◄────── Twilio Webhooks
│  (Render)       │◄────── Stripe Webhooks
└────────┬────────┘
         │
         ↓ Database Queries
┌─────────────────┐
│  PostgreSQL     │
│  Database       │
│  (Neon)         │
└─────────────────┘

External Services:
├── Twilio (Call Masking)
├── Stripe (Payments)
└── SendGrid (Email - Optional)
```

### Technology Stack

**Frontend (Next.js 16)**
- TypeScript for type safety
- TailwindCSS for styling
- React Three Fiber for 3D graphics
- Framer Motion for animations
- Zustand for state management
- React Hook Form + Zod for validation
- Axios for API communication

**Backend (Node.js + Express)**
- Prisma ORM for database
- JWT for authentication
- Bcrypt for password hashing
- Express Validator for input validation
- Helmet for security headers
- Rate limiting middleware
- CORS protection

**Database (PostgreSQL)**
- Normalized schema
- Indexes for performance
- Audit logging
- Session management
- Analytics tracking

**External Services**
- Twilio: Call proxy, SMS
- Stripe: Payment processing
- Neon/Supabase: Database hosting
- Vercel: Frontend hosting
- Render: Backend hosting

---

## 🔐 Security Architecture

### Authentication Flow
```
1. User Registration
   ├── Password hashed with bcrypt (12 rounds)
   ├── Phone number encrypted (AES-256)
   └── JWT token generated

2. User Login
   ├── Credentials validated
   ├── Session created in database
   └── JWT token returned

3. Protected Routes
   ├── Token verified
   ├── Session checked
   └── User data attached to request
```

### Data Protection
- **Phone Numbers**: Encrypted at rest using AES-256
- **Passwords**: Hashed with bcrypt (cost factor: 12)
- **Tokens**: JWT with expiration and signature verification
- **API**: Rate limiting, CORS, Helmet security headers
- **Database**: SSL connections, parameterized queries

### Privacy Features
- Anonymous calling via Twilio proxy
- No phone number exposure
- Encrypted personal data
- Session-based authentication
- Audit logging for compliance

---

## 📊 Database Schema Design

### Entity Relationship Diagram

```
Users (1) ────< (N) Vehicles (1) ────< (1) QRCodes (1) ────< (N) Calls
  │                                                              │
  │                                                              │
  └────< (N) Sessions                                           │
  │                                                              │
  └────< (N) Payments                                           │
                                                                 │
                                                                 └────< (N) Analytics

AuditLogs (standalone tracking)
```

### Key Tables
1. **Users**: Authentication, profile, admin status
2. **Vehicles**: Car details, ownership
3. **QRCodes**: Unique identifiers, Twilio mapping
4. **Calls**: Call history, duration, status
5. **Payments**: Transaction records, subscriptions
6. **Sessions**: Active user sessions
7. **Analytics**: Event tracking, metrics
8. **AuditLogs**: System-wide activity logs

---

## 🔄 User Flows

### Vehicle Owner Flow
```
1. Register Account
   ↓
2. Login
   ↓
3. Add Vehicle Details
   ↓
4. Generate QR Code (Auto)
   ↓
5. Download & Print QR
   ↓
6. Place on Vehicle
   ↓
7. Monitor Dashboard
   ├── View scan count
   ├── Check call history
   └── See analytics
```

### Caller Flow
```
1. Find Parked Vehicle
   ↓
2. Scan QR Code
   ↓
3. View Vehicle Info
   ↓
4. Enter Phone Number
   ↓
5. Initiate Call
   ↓
6. Connect to Owner (Anonymous)
   ↓
7. Communication Complete
```

### Payment Flow
```
1. Choose Plan
   ↓
2. Redirect to Stripe
   ↓
3. Complete Payment
   ↓
4. Webhook Notification
   ↓
5. Update Database
   ↓
6. Upgrade QR Code
```

---

## 🎨 Frontend Architecture

### Component Structure
```
app/
├── layout.tsx (Root)
├── page.tsx (Landing)
├── auth/
│   ├── login/page.tsx
│   └── register/page.tsx
├── dashboard/
│   ├── page.tsx
│   ├── vehicles/page.tsx
│   └── analytics/page.tsx
├── scan/[qrId]/page.tsx
├── pricing/page.tsx
└── admin/page.tsx

components/
├── Navbar.tsx
├── Car3D.tsx
├── Footer.tsx
├── VehicleCard.tsx
├── QRDisplay.tsx
└── AnalyticsChart.tsx

lib/
├── api.ts (API client)
├── store.ts (Zustand)
└── utils.ts (Helpers)
```

### State Management
- **Zustand**: Global state (auth, vehicles)
- **React Hook Form**: Form state
- **URL Params**: Routing state
- **Local Storage**: Persistence

---

## 🔌 API Architecture

### RESTful Endpoints
```
/api/auth/*         - Authentication
/api/vehicles/*     - Vehicle management
/api/calls/*        - Call handling
/api/payments/*     - Payment processing
/api/analytics/*    - Analytics
/api/admin/*        - Admin functions
```

### Middleware Stack
```
Request
  ↓
Rate Limiter
  ↓
CORS Handler
  ↓
Body Parser
  ↓
Authentication (if protected)
  ↓
Validation
  ↓
Route Handler
  ↓
Response/Error
```

---

## 📈 Scalability Considerations

### Current Capacity
- **Users**: 10,000+ concurrent
- **Vehicles**: 50,000+
- **Calls**: 1,000/hour
- **Database**: 100GB storage

### Scaling Strategy
1. **Horizontal Scaling**
   - Multiple backend instances
   - Load balancer
   - Database read replicas

2. **Vertical Scaling**
   - Upgrade server resources
   - Optimize queries
   - Add caching layer

3. **Service Optimization**
   - CDN for QR images
   - Redis for sessions
   - ElasticSearch for analytics

---

## 🧪 Testing Strategy

### Backend Tests
- Unit tests: Controllers, services
- Integration tests: API endpoints
- E2E tests: Complete workflows

### Frontend Tests
- Component tests: React components
- Integration tests: Page flows
- E2E tests: Cypress/Playwright

### Manual Testing
- Cross-browser compatibility
- Mobile responsiveness
- Performance testing
- Security audits

---

## 📊 Analytics & Monitoring

### Metrics Tracked
- User registrations
- Vehicle registrations
- QR scans
- Call attempts
- Call completion rate
- Payment conversions
- Error rates
- Response times

### Monitoring Tools
- Render: Server metrics
- Vercel: Frontend analytics
- Stripe: Payment metrics
- Twilio: Call logs
- Custom: Database queries

---

## 💰 Business Model

### Revenue Streams
1. **Free Plan**: $0
   - 1 QR code
   - Basic features
   - Ad-supported (future)

2. **Basic Plan**: $9.99/month
   - 3 QR codes
   - 30-day history
   - Email support

3. **Premium Plan**: $19.99/month
   - Unlimited QR codes
   - 1-year history
   - Custom designs
   - Priority support

4. **Lifetime**: $49.99 one-time
   - All premium features
   - Forever access
   - Early feature access

### Monetization Strategy
- Freemium model
- Subscription revenue
- One-time purchases
- Future: Enterprise/API access

---

## 🚀 Roadmap

### Phase 1 (Complete) ✅
- User authentication
- Vehicle management
- QR generation
- Anonymous calling
- Payment integration
- Analytics dashboard

### Phase 2 (Q2 2025)
- Mobile app (React Native)
- SMS messaging
- Voice messages
- Multi-language support
- Advanced analytics
- Referral system

### Phase 3 (Q3 2025)
- AI spam detection
- Custom domains
- White-label solution
- Enterprise features
- Public API
- Webhook system

### Phase 4 (Q4 2025)
- IoT integration
- Voice assistants
- AR QR scanning
- Blockchain verification
- Global expansion

---

## 🤝 Contributing

### Development Workflow
1. Fork repository
2. Create feature branch
3. Make changes
4. Write tests
5. Submit PR
6. Code review
7. Merge to main
8. Auto-deploy

### Code Standards
- ESLint configuration
- Prettier formatting
- TypeScript strict mode
- JSDoc comments
- Git commit conventions

---

## 📞 Support & Community

### Resources
- Documentation: `/docs`
- API Reference: `/docs/API.md`
- Deployment Guide: `/docs/DEPLOYMENT.md`
- Security Policy: `/docs/SECURITY.md`

### Contact
- GitHub Issues: Bug reports
- Email: support@ghostdial.app
- Discord: Community chat (future)

---

## 📝 License

MIT License - See LICENSE file

---

## 🙏 Acknowledgments

**Created by: Soumya Suman Kar**

Special thanks to:
- Twilio for call masking technology
- Stripe for payment infrastructure
- Vercel for amazing hosting
- Next.js team for the framework
- Open-source community

---

## 📚 Additional Resources

- [Live Demo](https://ghostdial.vercel.app)
- [API Documentation](./API.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Security Policy](./SECURITY.md)
- [Contributing Guide](../CONTRIBUTING.md)

---

**Built with ❤️ by Soumya Suman Kar**  
**Last Updated**: January 2025  
**Status**: Production Ready 🚀
