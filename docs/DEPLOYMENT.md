# Ghost Dial Deployment Guide

**Created by: Soumya Suman Kar**

This guide will walk you through deploying Ghost Dial to production.

---

## 📋 Prerequisites

Before deploying, ensure you have:

- [ ] GitHub repository set up
- [ ] Twilio account with verified number
- [ ] Stripe account with API keys
- [ ] PostgreSQL database ready
- [ ] Domain name (optional)

---

## 🗄️ Database Setup (Neon/Supabase)

### Option 1: Neon (Recommended)

1. **Create Account**
   - Visit [neon.tech](https://neon.tech)
   - Sign up with GitHub

2. **Create Project**
   - Click "Create Project"
   - Choose region closest to your users
   - Copy the connection string

3. **Configure Database**
   ```
   DATABASE_URL=postgresql://username:password@ep-xxx.region.neon.tech/ghostdial?sslmode=require
   ```

### Option 2: Supabase

1. **Create Account**
   - Visit [supabase.com](https://supabase.com)
   - Create new project

2. **Get Connection String**
   - Go to Settings → Database
   - Copy "Connection string" (URI mode)
   - Enable "Use connection pooling"

3. **Configure**
   ```
   DATABASE_URL=postgresql://postgres:password@db.xxx.supabase.co:5432/postgres
   ```

---

## 🔧 Backend Deployment (Render)

### Step 1: Prepare Repository

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Create `.dockerignore` (optional)**
   ```
   node_modules
   .env
   .git
   ```

### Step 2: Deploy to Render

1. **Create Account**
   - Visit [render.com](https://render.com)
   - Sign up with GitHub

2. **New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select `ghostdial/backend` directory

3. **Configure Service**
   ```
   Name: ghostdial-api
   Environment: Node
   Build Command: npm install && npx prisma generate
   Start Command: npm start
   ```

4. **Environment Variables**
   Add the following in Environment section:
   ```
   NODE_ENV=production
   PORT=5000
   DATABASE_URL=<your-neon-connection-string>
   JWT_SECRET=<generate-secure-key>
   JWT_EXPIRES_IN=7d
   
   TWILIO_ACCOUNT_SID=<your-twilio-sid>
   TWILIO_AUTH_TOKEN=<your-twilio-token>
   TWILIO_PHONE_NUMBER=<your-twilio-number>
   TWILIO_PROXY_SERVICE_SID=<proxy-service-sid>
   
   STRIPE_SECRET_KEY=<your-stripe-secret>
   STRIPE_WEBHOOK_SECRET=<webhook-secret>
   STRIPE_PRICE_ID_BASIC=<price-id>
   STRIPE_PRICE_ID_PREMIUM=<price-id>
   
   FRONTEND_URL=https://ghostdial.vercel.app
   
   ENCRYPTION_KEY=<32-byte-hex-key>
   
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (~5 minutes)
   - Note your API URL: `https://ghostdial-api.onrender.com`

6. **Run Migrations**
   - Go to Shell tab
   - Run: `npx prisma migrate deploy`

### Step 3: Alternative - Railway

1. **Create Account** at [railway.app](https://railway.app)
2. **New Project** → Import from GitHub
3. **Configure**
   - Root Directory: `ghostdial/backend`
   - Start Command: `npm start`
4. **Add Variables** (same as Render)
5. **Deploy**

---

## 🎨 Frontend Deployment (Vercel)

### Step 1: Prepare Build

1. **Update Environment**
   Create `.env.production`:
   ```
   NEXT_PUBLIC_API_URL=https://ghostdial-api.onrender.com/api
   NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_live_...
   ```

### Step 2: Deploy to Vercel

1. **Create Account**
   - Visit [vercel.com](https://vercel.com)
   - Sign up with GitHub

2. **Import Project**
   - Click "New Project"
   - Import your GitHub repository

3. **Configure**
   ```
   Framework Preset: Next.js
   Root Directory: ghostdial/frontend
   Build Command: npm run build
   Output Directory: .next
   ```

4. **Environment Variables**
   Add in project settings:
   ```
   NEXT_PUBLIC_API_URL=https://ghostdial-api.onrender.com/api
   NEXT_PUBLIC_STRIPE_PUBLIC_KEY=pk_live_...
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait ~2 minutes
   - Your site: `https://ghostdial.vercel.app`

### Step 3: Custom Domain (Optional)

1. **Add Domain** in Vercel
   - Go to Settings → Domains
   - Add your domain: `ghostdial.app`

2. **Configure DNS**
   Add these records at your domain provider:
   ```
   Type: CNAME
   Name: @
   Value: cname.vercel-dns.com
   ```

---

## 🔐 Twilio Configuration

### Step 1: Create Account
1. Visit [twilio.com](https://twilio.com)
2. Sign up and verify phone

### Step 2: Get Phone Number
1. Go to Phone Numbers → Buy a Number
2. Choose a number with Voice capability
3. Note the number: `+1234567890`

### Step 3: Configure Webhooks
1. Go to your phone number settings
2. **Voice Configuration**
   - A Call Comes In: `https://ghostdial-api.onrender.com/api/calls/webhook/voice`
   - Method: HTTP POST

3. **Status Callback**
   - Status Callback URL: `https://ghostdial-api.onrender.com/api/calls/webhook/status`
   - Method: HTTP POST

### Step 4: Create Proxy Service
1. Go to Programmable Voice → Proxy
2. Create new service
3. Note the Service SID
4. Add to environment variables

### Step 5: Test
```bash
curl -X POST https://ghostdial-api.onrender.com/api/calls/initiate/test-qr-id \
  -H "Content-Type: application/json" \
  -d '{"callerPhone": "+1234567890"}'
```

---

## 💳 Stripe Configuration

### Step 1: Create Account
1. Visit [stripe.com](https://stripe.com)
2. Create account and complete verification

### Step 2: Create Products
1. Go to Products
2. **Create Basic Plan**
   - Name: Ghost Dial Basic
   - Price: $9.99/month
   - Recurring: Monthly
   - Note the Price ID

3. **Create Premium Plan**
   - Name: Ghost Dial Premium
   - Price: $19.99/month
   - Recurring: Monthly
   - Note the Price ID

### Step 3: Configure Webhook
1. Go to Developers → Webhooks
2. Add endpoint: `https://ghostdial-api.onrender.com/api/payments/webhook`
3. Select events:
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
4. Note the Signing Secret

### Step 4: Get API Keys
1. Go to Developers → API Keys
2. Copy Secret Key (starts with `sk_live_...`)
3. Copy Publishable Key (starts with `pk_live_...`)

---

## 🔍 Post-Deployment Checklist

### Backend
- [ ] API health check working: `https://your-api.com/health`
- [ ] Database migrations applied
- [ ] Environment variables set
- [ ] CORS configured for frontend URL
- [ ] Rate limiting active
- [ ] Error logging enabled

### Frontend
- [ ] Site loads correctly
- [ ] API calls working
- [ ] Authentication flow works
- [ ] 3D car model renders
- [ ] Forms submitting properly
- [ ] Mobile responsive

### Services
- [ ] Twilio webhook receiving calls
- [ ] Stripe checkout working
- [ ] QR codes generating
- [ ] SMS notifications sending
- [ ] Email notifications (if configured)

### Testing
- [ ] Register new user
- [ ] Add vehicle
- [ ] Generate QR code
- [ ] Scan QR code
- [ ] Initiate test call
- [ ] Process test payment
- [ ] Check analytics dashboard

---

## 🔧 Maintenance

### Database Backups
**Neon:**
- Automatic daily backups
- 7-day retention
- Point-in-time recovery available

**Manual Backup:**
```bash
pg_dump $DATABASE_URL > backup.sql
```

### Monitoring
1. **Render Dashboard** - Server metrics
2. **Vercel Analytics** - Frontend performance
3. **Stripe Dashboard** - Payment metrics
4. **Twilio Console** - Call logs

### Logs
```bash
# Render logs
render logs

# Vercel logs
vercel logs

# Database
psql $DATABASE_URL
```

### Updates
```bash
# Pull latest changes
git pull origin main

# Backend auto-redeploys on Render
# Frontend auto-redeploys on Vercel
```

---

## 🚨 Troubleshooting

### Issue: Database Connection Failed
**Solution:**
- Check DATABASE_URL format
- Verify IP whitelist (some providers)
- Ensure SSL mode enabled

### Issue: CORS Error
**Solution:**
- Update FRONTEND_URL in backend env
- Check CORS middleware configuration
- Clear browser cache

### Issue: Twilio Not Calling
**Solution:**
- Verify webhook URLs are HTTPS
- Check Twilio console for errors
- Ensure phone number verified
- Check account balance

### Issue: Stripe Checkout Not Working
**Solution:**
- Verify API keys (test vs live)
- Check webhook endpoint
- Ensure price IDs correct
- Test in Stripe dashboard

### Issue: QR Code Not Generating
**Solution:**
- Check file permissions
- Verify qr-codes directory exists
- Check disk space
- Review error logs

---

## 📊 Performance Optimization

### Backend
- Enable compression
- Use connection pooling
- Cache frequently accessed data
- Optimize database queries
- Use CDN for QR images

### Frontend
- Enable Next.js image optimization
- Lazy load 3D components
- Minimize bundle size
- Use ISR for static pages
- Implement service workers

### Database
- Create proper indexes
- Regular VACUUM
- Optimize query plans
- Archive old data

---

## 🔒 Security Hardening

### Environment Variables
```bash
# Generate secure keys
openssl rand -hex 32  # JWT_SECRET
openssl rand -hex 32  # ENCRYPTION_KEY
```

### SSL/TLS
- Enforce HTTPS
- Update security headers
- Enable HSTS
- Configure CSP

### Rate Limiting
- Adjust limits based on usage
- Add IP-based blocking
- Monitor for abuse

### Secrets Management
- Use environment variables
- Never commit secrets
- Rotate keys regularly
- Use secret managers (AWS Secrets, etc.)

---

## 📈 Scaling

### Horizontal Scaling
- Multiple backend instances
- Load balancer
- Read replicas for database
- CDN for static assets

### Vertical Scaling
- Upgrade server resources
- Optimize queries
- Cache layer (Redis)
- Database partitioning

---

## 💰 Cost Estimates

### Monthly Costs (1000 active users)

| Service | Plan | Cost |
|---------|------|------|
| Neon Database | Pro | $19 |
| Render Backend | Starter | $7 |
| Vercel Frontend | Pro | $20 |
| Twilio | Pay-as-go | ~$50 |
| Stripe | 2.9% + $0.30 | Variable |
| **Total** | | **~$100/mo** |

---

## 🎯 Next Steps

1. Set up monitoring (Sentry, LogRocket)
2. Configure CDN (Cloudflare)
3. Add analytics (PostHog, Mixpanel)
4. Set up CI/CD (GitHub Actions)
5. Create staging environment
6. Write E2E tests
7. Set up status page

---

**Deployed successfully? Congratulations! 🎉**

**Created by: Soumya Suman Kar**  
**Last Updated**: January 2025
