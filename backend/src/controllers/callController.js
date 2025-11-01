/**
 * Call Controller - Anonymous Calling System
 * Created by: Soumya Suman Kar
 */

import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { initiateCall, handleCallRouting, sendSMS, getCallDetails } from '../services/twilioService.js';
import { decrypt } from '../utils/encryption.js';
import { validateQRId } from '../utils/qrCode.js';

/**
 * Get QR code details by scanning
 */
export const scanQRCode = async (req, res, next) => {
  try {
    const { qrId } = req.params;

    if (!validateQRId(qrId)) {
      return next(new AppError('Invalid QR code', 400));
    }

    const qrCode = await prisma.qRCode.findUnique({
      where: { id: qrId },
      include: {
        vehicle: {
          select: {
            vehicleNo: true,
            model: true,
            color: true
          }
        }
      }
    });

    if (!qrCode) {
      return next(new AppError('QR code not found', 404));
    }

    if (!qrCode.isActive) {
      return next(new AppError('This QR code has been deactivated', 403));
    }

    // Check if QR code has expired
    if (qrCode.expiresAt && new Date() > qrCode.expiresAt) {
      return next(new AppError('This QR code has expired', 403));
    }

    // Update scan count
    await prisma.qRCode.update({
      where: { id: qrId },
      data: {
        totalScans: { increment: 1 },
        lastScannedAt: new Date()
      }
    });

    // Log analytics
    await prisma.analytics.create({
      data: {
        qrCodeId: qrId,
        eventType: 'scan',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        metadata: {
          referrer: req.headers['referer'] || null
        }
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        qrCode: {
          id: qrCode.id,
          vehicle: qrCode.vehicle,
          canCall: true
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Initiate call to vehicle owner
 */
export const initiateOwnerCall = async (req, res, next) => {
  try {
    const { qrId } = req.params;
    const { callerPhone } = req.body;

    if (!validateQRId(qrId)) {
      return next(new AppError('Invalid QR code', 400));
    }

    const qrCode = await prisma.qRCode.findUnique({
      where: { id: qrId },
      include: {
        vehicle: {
          include: {
            user: true
          }
        }
      }
    });

    if (!qrCode || !qrCode.isActive) {
      return next(new AppError('QR code not available', 404));
    }

    // Decrypt owner's phone
    const ownerPhone = decrypt(qrCode.vehicle.user.phone);

    // Initiate call through Twilio
    const callData = await initiateCall(
      qrCode.twilioSessionSid,
      callerPhone,
      ownerPhone
    );

    // Create call record
    const call = await prisma.call.create({
      data: {
        qrCodeId: qrId,
        callerIp: req.ip,
        callerUserAgent: req.headers['user-agent'],
        twilioCallSid: callData.callSid,
        callStatus: 'INITIATED'
      }
    });

    // Log analytics
    await prisma.analytics.create({
      data: {
        qrCodeId: qrId,
        eventType: 'call_initiated',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        metadata: {
          callSid: callData.callSid
        }
      }
    });

    // Send SMS notification to owner
    await sendSMS(
      ownerPhone,
      `Someone is trying to reach you regarding your vehicle ${qrCode.vehicle.vehicleNo}. Call incoming...`
    );

    res.status(200).json({
      status: 'success',
      message: 'Call initiated successfully',
      data: {
        callId: call.id,
        status: callData.status
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Twilio voice webhook handler
 */
export const handleVoiceWebhook = async (req, res, next) => {
  try {
    const { CallSid, From, To } = req.body;

    // Find call record
    const call = await prisma.call.findUnique({
      where: { twilioCallSid: CallSid },
      include: {
        qrCode: {
          include: {
            vehicle: {
              include: {
                user: true
              }
            }
          }
        }
      }
    });

    if (!call) {
      return res.status(404).send('Call not found');
    }

    const ownerPhone = decrypt(call.qrCode.vehicle.user.phone);

    // Generate TwiML response
    const twiml = handleCallRouting(ownerPhone);

    res.type('text/xml');
    res.send(twiml);
  } catch (error) {
    next(error);
  }
};

/**
 * Twilio call status webhook handler
 */
export const handleCallStatusWebhook = async (req, res, next) => {
  try {
    const { CallSid, CallStatus, CallDuration } = req.body;

    // Update call record
    await prisma.call.updateMany({
      where: { twilioCallSid: CallSid },
      data: {
        callStatus: CallStatus.toUpperCase(),
        duration: parseInt(CallDuration) || 0,
        ...(CallStatus === 'completed' && { endedAt: new Date() })
      }
    });

    // Log analytics if call completed
    if (CallStatus === 'completed') {
      const call = await prisma.call.findFirst({
        where: { twilioCallSid: CallSid }
      });

      if (call) {
        await prisma.analytics.create({
          data: {
            qrCodeId: call.qrCodeId,
            eventType: 'call_completed',
            metadata: {
              callSid: CallSid,
              duration: CallDuration
            }
          }
        });
      }
    }

    res.status(200).send('OK');
  } catch (error) {
    next(error);
  }
};

/**
 * Get call history for a vehicle
 */
export const getCallHistory = async (req, res, next) => {
  try {
    const { vehicleId } = req.params;

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id: vehicleId,
        userId: req.user.id
      }
    });

    if (!vehicle) {
      return next(new AppError('Vehicle not found', 404));
    }

    const calls = await prisma.call.findMany({
      where: {
        qrCode: {
          vehicleId: vehicleId
        }
      },
      orderBy: { callTime: 'desc' },
      take: 50,
      select: {
        id: true,
        callStatus: true,
        duration: true,
        callTime: true,
        endedAt: true,
        callerIp: true
      }
    });

    res.status(200).json({
      status: 'success',
      data: { calls }
    });
  } catch (error) {
    next(error);
  }
};
