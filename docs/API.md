# Ghost Dial API Documentation

**Version**: 1.0.0  
**Base URL**: `https://api.ghostdial.app/api` (Production)  
**Base URL**: `http://localhost:5000/api` (Development)

---

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Endpoints

### 1. Authentication

#### Register User
```http
POST /auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "password": "SecurePass123"
}
```

**Response (201):**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "createdAt": "2025-01-01T00:00:00.000Z"
    },
    "token": "jwt-token"
  }
}
```

#### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "isAdmin": false
    },
    "token": "jwt-token"
  }
}
```

#### Get Profile
```http
GET /auth/profile
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "isAdmin": false,
      "vehicles": [...]
    }
  }
}
```

---

### 2. Vehicles

#### Register Vehicle
```http
POST /vehicles
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "vehicleNo": "ABC1234",
  "model": "Tesla Model 3",
  "color": "Blue",
  "planType": "FREE"
}
```

**Response (201):**
```json
{
  "status": "success",
  "message": "Vehicle registered successfully",
  "data": {
    "vehicle": {
      "id": "uuid",
      "vehicleNo": "ABC1234",
      "model": "Tesla Model 3",
      "color": "Blue",
      "qrCode": {
        "id": "qr-uuid",
        "qrUrl": "https://ghostdial.app/scan/qr-uuid",
        "qrImagePath": "/qr-codes/qr-uuid.png",
        "planType": "FREE"
      }
    }
  }
}
```

#### Get All Vehicles
```http
GET /vehicles
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "vehicles": [
      {
        "id": "uuid",
        "vehicleNo": "ABC1234",
        "model": "Tesla Model 3",
        "color": "Blue",
        "isActive": true,
        "qrCode": {
          "id": "qr-uuid",
          "qrUrl": "https://ghostdial.app/scan/qr-uuid",
          "totalScans": 42,
          "planType": "FREE"
        }
      }
    ]
  }
}
```

#### Update Vehicle
```http
PATCH /vehicles/:id
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "model": "Tesla Model S",
  "color": "Red"
}
```

#### Delete Vehicle
```http
DELETE /vehicles/:id
Authorization: Bearer <token>
```

#### Toggle QR Status
```http
PATCH /vehicles/:id/toggle-qr
Authorization: Bearer <token>
```

---

### 3. Calls

#### Scan QR Code
```http
GET /calls/scan/:qrId
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "qrCode": {
      "id": "qr-uuid",
      "vehicle": {
        "vehicleNo": "ABC1234",
        "model": "Tesla Model 3",
        "color": "Blue"
      },
      "canCall": true
    }
  }
}
```

#### Initiate Call
```http
POST /calls/initiate/:qrId
```

**Request Body:**
```json
{
  "callerPhone": "+9876543210"
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Call initiated successfully",
  "data": {
    "callId": "call-uuid",
    "status": "initiated"
  }
}
```

#### Get Call History
```http
GET /calls/history/:vehicleId
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "calls": [
      {
        "id": "call-uuid",
        "callStatus": "COMPLETED",
        "duration": 120,
        "callTime": "2025-01-01T12:00:00.000Z",
        "callerIp": "192.168.1.1"
      }
    ]
  }
}
```

---

### 4. Payments

#### Create Payment Session
```http
POST /payments/create-session
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "planType": "PREMIUM"
}
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "sessionId": "stripe-session-id",
    "url": "https://checkout.stripe.com/..."
  }
}
```

#### Get Payment History
```http
GET /payments/history
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "payments": [
      {
        "id": "payment-uuid",
        "amount": 19.99,
        "currency": "usd",
        "planType": "PREMIUM",
        "status": "SUCCEEDED",
        "createdAt": "2025-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

#### Stripe Webhook
```http
POST /payments/webhook
Content-Type: application/json
Stripe-Signature: <signature>
```

---

### 5. Analytics

#### Get Dashboard Stats
```http
GET /analytics/dashboard
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "totalVehicles": 5,
    "totalScans": 420,
    "totalCalls": 150,
    "recentActivity": [...]
  }
}
```

#### Get Vehicle Analytics
```http
GET /analytics/vehicle/:vehicleId?days=30
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "totalScans": 42,
    "analytics": [...],
    "callStats": [...],
    "dailyScans": [...]
  }
}
```

---

### 6. Admin (Requires Admin Role)

#### Get All Users
```http
GET /admin/users?page=1&limit=20
Authorization: Bearer <admin-token>
```

#### Get System Stats
```http
GET /admin/stats
Authorization: Bearer <admin-token>
```

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "stats": {
      "totalUsers": 1000,
      "totalVehicles": 2500,
      "totalQRCodes": 2500,
      "totalCalls": 50000,
      "totalRevenue": 15000
    }
  }
}
```

#### Toggle User Status
```http
PATCH /admin/users/:userId/toggle
Authorization: Bearer <admin-token>
```

#### Revoke QR Code
```http
PATCH /admin/qr/:qrId/revoke
Authorization: Bearer <admin-token>
```

#### Get Audit Logs
```http
GET /admin/audit-logs?page=1&limit=50
Authorization: Bearer <admin-token>
```

---

## Error Responses

All errors follow this format:

```json
{
  "status": "error",
  "message": "Error description"
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

---

## Rate Limiting

- **General API**: 100 requests per 15 minutes
- **Authentication**: 5 requests per 15 minutes
- **Call Initiation**: 3 requests per minute

---

## Webhooks

### Twilio Voice Webhook
```http
POST /calls/webhook/voice
```

Twilio sends call events to this endpoint.

### Twilio Status Webhook
```http
POST /calls/webhook/status
```

Receives call status updates (initiated, ringing, completed, etc.)

### Stripe Webhook
```http
POST /payments/webhook
```

Receives payment events (checkout.session.completed, payment_intent.succeeded, etc.)

---

## SDKs & Client Libraries

### JavaScript/TypeScript
```typescript
import { api } from '@/lib/api';

// Login
const response = await api.auth.login({
  email: 'user@example.com',
  password: 'password'
});

// Register vehicle
const vehicle = await api.vehicles.register({
  vehicleNo: 'ABC1234',
  model: 'Tesla Model 3',
  planType: 'FREE'
});
```

---

**Created by: Soumya Suman Kar**  
**Last Updated**: January 2025
