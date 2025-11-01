/**
 * Main Routes Index
 * Created by: Soumya Suman Kar
 */

import express from 'express';
import authRoutes from './auth.routes.js';
import vehicleRoutes from './vehicle.routes.js';
import callRoutes from './call.routes.js';
import paymentRoutes from './payment.routes.js';
import analyticsRoutes from './analytics.routes.js';
import adminRoutes from './admin.routes.js';

const router = express.Router();

// API v1 routes
router.use('/auth', authRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/calls', callRoutes);
router.use('/payments', paymentRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/admin', adminRoutes);

export default router;
