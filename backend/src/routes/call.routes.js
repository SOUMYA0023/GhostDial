/**
 * Call Routes
 * Created by: Soumya Suman Kar
 */

import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validator.js';
import { authenticate } from '../middleware/auth.js';
import { callRateLimiter } from '../middleware/rateLimiter.js';
import {
  scanQRCode,
  initiateOwnerCall,
  handleVoiceWebhook,
  handleCallStatusWebhook,
  getCallHistory
} from '../controllers/callController.js';

const router = express.Router();

// Validation rules
const callValidation = [
  body('callerPhone').matches(/^\+?[1-9]\d{9,14}$/).withMessage('Valid phone number is required'),
  validate
];

// Public routes (no auth required)
router.get('/scan/:qrId', scanQRCode);
router.post('/initiate/:qrId', callRateLimiter, callValidation, initiateOwnerCall);

// Twilio webhooks
router.post('/webhook/voice', handleVoiceWebhook);
router.post('/webhook/status', handleCallStatusWebhook);

// Protected routes
router.get('/history/:vehicleId', authenticate, getCallHistory);

export default router;
