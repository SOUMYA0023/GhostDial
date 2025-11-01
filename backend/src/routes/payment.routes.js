/**
 * Payment Routes
 * Created by: Soumya Suman Kar
 */

import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validator.js';
import { authenticate } from '../middleware/auth.js';
import {
  createPaymentSession,
  handleStripeWebhook,
  getPaymentHistory,
  verifyPayment
} from '../controllers/paymentController.js';

const router = express.Router();

// Validation rules
const paymentValidation = [
  body('planType').isIn(['BASIC', 'PREMIUM', 'LIFETIME']).withMessage('Invalid plan type'),
  validate
];

// Webhook (raw body required)
router.post('/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook);

// Protected routes
router.use(authenticate);

router.post('/create-session', paymentValidation, createPaymentSession);
router.get('/history', getPaymentHistory);
router.get('/verify/:sessionId', verifyPayment);

export default router;
