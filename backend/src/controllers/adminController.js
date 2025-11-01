/**
 * Admin Controller
 * Created by: Soumya Suman Kar
 */

import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Get all users (Admin only)
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const users = await prisma.user.findMany({
      skip: (page - 1) * limit,
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
        _count: {
          select: {
            vehicles: true,
            payments: true
          }
        }
      }
    });

    const total = await prisma.user.count();

    res.status(200).json({
      status: 'success',
      data: {
        users,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get system statistics
 */
export const getSystemStats = async (req, res, next) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalVehicles = await prisma.vehicle.count();
    const totalQRCodes = await prisma.qRCode.count();
    const totalCalls = await prisma.call.count();
    const totalRevenue = await prisma.payment.aggregate({
      where: { status: 'SUCCEEDED' },
      _sum: { amount: true }
    });

    const recentUsers = await prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      }
    });

    const recentPayments = await prisma.payment.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        stats: {
          totalUsers,
          totalVehicles,
          totalQRCodes,
          totalCalls,
          totalRevenue: totalRevenue._sum.amount || 0
        },
        recentUsers,
        recentPayments
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle user active status
 */
export const toggleUserStatus = async (req, res, next) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return next(new AppError('User not found', 404));
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        isActive: !user.isActive
      }
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'USER_STATUS_CHANGED',
        entityType: 'user',
        entityId: userId,
        changes: {
          isActive: updatedUser.isActive
        }
      }
    });

    res.status(200).json({
      status: 'success',
      message: `User ${updatedUser.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { user: updatedUser }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Revoke QR code
 */
export const revokeQRCode = async (req, res, next) => {
  try {
    const { qrId } = req.params;

    const qrCode = await prisma.qRCode.findUnique({
      where: { id: qrId }
    });

    if (!qrCode) {
      return next(new AppError('QR code not found', 404));
    }

    await prisma.qRCode.update({
      where: { id: qrId },
      data: { isActive: false }
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'QR_CODE_REVOKED',
        entityType: 'qrcode',
        entityId: qrId
      }
    });

    res.status(200).json({
      status: 'success',
      message: 'QR code revoked successfully'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get audit logs
 */
export const getAuditLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;

    const logs = await prisma.auditLog.findMany({
      skip: (page - 1) * limit,
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' }
    });

    const total = await prisma.auditLog.count();

    res.status(200).json({
      status: 'success',
      data: {
        logs,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};
