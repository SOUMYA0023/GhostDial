/**
 * Vehicle Routes
 * Created by: Soumya Suman Kar
 */

import express from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validator.js';
import { authenticate } from '../middleware/auth.js';
import {
  registerVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  toggleQRStatus
} from '../controllers/vehicleController.js';

const router = express.Router();

// Validation rules
const vehicleValidation = [
  body('vehicleNo').trim().notEmpty().withMessage('Vehicle number is required'),
  body('model').optional().trim(),
  body('color').optional().trim(),
  body('planType').optional().isIn(['FREE', 'BASIC', 'PREMIUM', 'LIFETIME']),
  validate
];

// All routes require authentication
router.use(authenticate);

router.post('/', vehicleValidation, registerVehicle);
router.get('/', getVehicles);
router.get('/:id', getVehicleById);
router.patch('/:id', updateVehicle);
router.delete('/:id', deleteVehicle);
router.patch('/:id/toggle-qr', toggleQRStatus);

export default router;
