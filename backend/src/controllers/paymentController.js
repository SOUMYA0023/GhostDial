/**
 * Payment Controller
 * Created by: Soumya Suman Kar
 */

import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { createCheckoutSession, verifyWebhookSignature, getSessionDetails } from '../services/stripeService.js';

/**
 * Create checkout session for QR purchase
 */
export const createPaymentSession = async (req, res, next) => {
  try {
    const { planType } = req.body;

    if (!['BASIC', 'PREMIUM', 'LIFETIME'].includes(planType)) {
      return next(new AppError('Invalid plan type', 400));
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    // Create Stripe checkout session
    const session = await createCheckoutSession(
      user.id,
      planType,
      user.email
    );

    // Create pending payment record
    await prisma.payment.create({
      data: {
        userId: user.id,
        amount: planType === 'BASIC' ? 9.99 : planType === 'PREMIUM' ? 19.99 : 49.99,
        currency: 'usd',
        stripeSessionId: session.sessionId,
        planType,
        status: 'PENDING'
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        sessionId: session.sessionId,
        url: session.url
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Stripe webhook handler
 */
export const handleStripeWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['stripe-signature'];
    const event = verifyWebhookSignature(req.rawBody, signature);

    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object);
        break;
      
      case 'payment_intent.succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;
      
      case 'payment_intent.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    next(error);
  }
};

/**
 * Handle successful checkout
 */
const handleCheckoutCompleted = async (session) => {
  const payment = await prisma.payment.findFirst({
    where: { stripeSessionId: session.id }
  });

  if (payment) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'SUCCEEDED',
        stripePaymentId: session.payment_intent,
        metadata: session
      }
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: payment.userId,
        action: 'PAYMENT_COMPLETED',
        entityType: 'payment',
        entityId: payment.id,
        changes: {
          planType: payment.planType,
          amount: payment.amount.toString()
        }
      }
    });
  }
};

/**
 * Handle successful payment intent
 */
const handlePaymentSucceeded = async (paymentIntent) => {
  await prisma.payment.updateMany({
    where: { stripePaymentId: paymentIntent.id },
    data: { status: 'SUCCEEDED' }
  });
};

/**
 * Handle failed payment
 */
const handlePaymentFailed = async (paymentIntent) => {
  await prisma.payment.updateMany({
    where: { stripePaymentId: paymentIntent.id },
    data: { status: 'FAILED' }
  });
};

/**
 * Get user payment history
 */
export const getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        amount: true,
        currency: true,
        planType: true,
        status: true,
        createdAt: true
      }
    });

    res.status(200).json({
      status: 'success',
      data: { payments }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify payment status
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const payment = await prisma.payment.findFirst({
      where: {
        stripeSessionId: sessionId,
        userId: req.user.id
      }
    });

    if (!payment) {
      return next(new AppError('Payment not found', 404));
    }

    const sessionDetails = await getSessionDetails(sessionId);

    res.status(200).json({
      status: 'success',
      data: {
        payment,
        sessionDetails
      }
    });
  } catch (error) {
    next(error);
  }
};
