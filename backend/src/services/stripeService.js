/**
 * Stripe Payment Service
 * Created by: Soumya Suman Kar
 */

import Stripe from 'stripe';
import { config } from '../config/index.js';

const stripe = new Stripe(config.stripe.secretKey);

/**
 * Create checkout session for QR code purchase
 */
export const createCheckoutSession = async (userId, planType, userEmail) => {
  try {
    const priceId = planType === 'PREMIUM' 
      ? config.stripe.priceIds.premium 
      : config.stripe.priceIds.basic;

    const session = await stripe.checkout.sessions.create({
      customer_email: userEmail,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: planType === 'LIFETIME' ? 'payment' : 'subscription',
      success_url: `${config.frontend.url}/dashboard?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${config.frontend.url}/pricing?payment=cancelled`,
      metadata: {
        userId,
        planType
      }
    });

    return {
      sessionId: session.id,
      url: session.url
    };
  } catch (error) {
    console.error('Stripe Checkout Session Error:', error);
    throw new Error('Failed to create checkout session');
  }
};

/**
 * Verify payment webhook signature
 */
export const verifyWebhookSignature = (payload, signature) => {
  try {
    const event = stripe.webhooks.constructEvent(
      payload,
      signature,
      config.stripe.webhookSecret
    );
    return event;
  } catch (error) {
    console.error('Webhook Signature Verification Error:', error);
    throw new Error('Invalid webhook signature');
  }
};

/**
 * Get session details
 */
export const getSessionDetails = async (sessionId) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return session;
  } catch (error) {
    console.error('Get Session Error:', error);
    throw new Error('Failed to retrieve session details');
  }
};

/**
 * Create refund
 */
export const createRefund = async (paymentIntentId, amount) => {
  try {
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amount
    });
    return refund;
  } catch (error) {
    console.error('Refund Error:', error);
    throw new Error('Failed to process refund');
  }
};

/**
 * Get customer payment methods
 */
export const getCustomerPaymentMethods = async (customerId) => {
  try {
    const paymentMethods = await stripe.paymentMethods.list({
      customer: customerId,
      type: 'card',
    });
    return paymentMethods.data;
  } catch (error) {
    console.error('Get Payment Methods Error:', error);
    return [];
  }
};

/**
 * Cancel subscription
 */
export const cancelSubscription = async (subscriptionId) => {
  try {
    const subscription = await stripe.subscriptions.cancel(subscriptionId);
    return subscription;
  } catch (error) {
    console.error('Cancel Subscription Error:', error);
    throw new Error('Failed to cancel subscription');
  }
};
