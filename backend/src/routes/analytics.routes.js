/**
 * Analytics Routes
 * Created by: Soumya Suman Kar
 */

import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getVehicleAnalytics,
  getDashboardStats
} from '../controllers/analyticsController.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.get('/dashboard', getDashboardStats);
router.get('/vehicle/:vehicleId', getVehicleAnalytics);

export default router;
