/**
 * Vehicle Controller
 * Created by: Soumya Suman Kar
 */

import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateQRCode, generatePremiumQRCode, deleteQRCode } from '../utils/qrCode.js';
import { createProxySession } from '../services/twilioService.js';
import { decrypt } from '../utils/encryption.js';

/**
 * Register new vehicle and generate QR code
 */
export const registerVehicle = async (req, res, next) => {
  try {
    const { vehicleNo, model, color, planType = 'FREE' } = req.body;

    // Check if vehicle already exists
    const existingVehicle = await prisma.vehicle.findUnique({
      where: { vehicleNo }
    });

    if (existingVehicle) {
      return next(new AppError('Vehicle with this number already registered', 400));
    }

    // Get user's phone number (decrypted)
    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });
    const ownerPhone = decrypt(user.phone);

    // Create vehicle
    const vehicle = await prisma.vehicle.create({
      data: {
        userId: req.user.id,
        vehicleNo: vehicleNo.toUpperCase(),
        model,
        color
      }
    });

    // Generate QR code
    const qrData = planType === 'PREMIUM'
      ? await generatePremiumQRCode(vehicle.id, vehicle.id)
      : await generateQRCode(vehicle.id, vehicle.id);

    // Create Twilio proxy session
    const twilioSession = await createProxySession(ownerPhone, vehicle.id);

    // Create QR code record
    const qrCode = await prisma.qRCode.create({
      data: {
        vehicleId: vehicle.id,
        qrUrl: qrData.qrUrl,
        qrImagePath: qrData.qrImagePath,
        twilioProxyNumber: twilioSession.proxyNumber,
        twilioSessionSid: twilioSession.sessionSid,
        planType,
        expiresAt: planType === 'LIFETIME' 
          ? null 
          : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year for paid plans
      }
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'VEHICLE_REGISTERED',
        entityType: 'vehicle',
        entityId: vehicle.id,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Vehicle registered successfully',
      data: {
        vehicle: {
          ...vehicle,
          qrCode: {
            id: qrCode.id,
            qrUrl: qrCode.qrUrl,
            qrImagePath: qrData.qrImagePublicPath,
            planType: qrCode.planType
          }
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all user vehicles
 */
export const getVehicles = async (req, res, next) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: req.user.id },
      include: {
        qrCode: {
          select: {
            id: true,
            qrUrl: true,
            qrImagePath: true,
            planType: true,
            totalScans: true,
            lastScannedAt: true,
            isActive: true,
            expiresAt: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      data: { vehicles }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get vehicle by ID
 */
export const getVehicleById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        qrCode: {
          include: {
            calls: {
              orderBy: { callTime: 'desc' },
              take: 10
            },
            analytics: {
              orderBy: { createdAt: 'desc' },
              take: 20
            }
          }
        }
      }
    });

    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: { vehicle }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update vehicle details
 */
export const updateVehicle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { model, color, isActive } = req.body;

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    const updatedVehicle = await prisma.vehicle.update({
      where: { id },
      data: {
        ...(model && { model }),
        ...(color && { color }),
        ...(typeof isActive === 'boolean' && { isActive })
      },
      include: {
        qrCode: true
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'Vehicle updated successfully',
      data: { vehicle: updatedVehicle }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete vehicle
 */
export const deleteVehicle = async (req, res, next) => {
  try {
    const { id } = req.params;

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        qrCode: true
      }
    });

    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    // Delete QR code image if exists
    if (vehicle.qrCode?.qrImagePath) {
      await deleteQRCode(vehicle.qrCode.qrImagePath);
    }

    // Delete vehicle (cascade will delete QR code)
    await prisma.vehicle.delete({
      where: { id }
    });

    res.status(200).json({
      status: 'success',
      message: 'Vehicle deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle QR code active status
 */
export const toggleQRStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        qrCode: true
      }
    });

    if (!vehicle || !vehicle.qrCode) {
      return next(new AppError('Vehicle or QR code not found', 404));
    }

    const updatedQR = await prisma.qRCode.update({
      where: { id: vehicle.qrCode.id },
      data: {
        isActive: !vehicle.qrCode.isActive
      }
    });

    res.status(200).json({
      status: 'success',
      message: `QR code ${updatedQR.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { qrCode: updatedQR }
    });
  } catch (error) {
    next(error);
  }
};
