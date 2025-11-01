/**
 * Admin Routes
 * Created by: Soumya Suman Kar
 */

import express from 'express';
import { authenticate, authorizeAdmin } from '../middleware/auth.js';
import {
  getAllUsers,
  getSystemStats,
  toggleUserStatus,
  revokeQRCode,
  getAuditLogs
} from '../controllers/adminController.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticate, authorizeAdmin);

router.get('/users', getAllUsers);
router.get('/stats', getSystemStats);
router.patch('/users/:userId/toggle', toggleUserStatus);
router.patch('/qr/:qrId/revoke', revokeQRCode);
router.get('/audit-logs', getAuditLogs);

export default router;
