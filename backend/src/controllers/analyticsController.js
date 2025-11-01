/**
 * Analytics Controller
 * Created by: Soumya Suman Kar
 */

import prisma from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';

/**
 * Get analytics for a vehicle
 */
export const getVehicleAnalytics = async (req, res, next) => {
  try {
    const { vehicleId } = req.params;
    const { days = 30 } = req.query;

    const vehicle = await prisma.vehicle.findFirst({
      where: {
        id: vehicleId,
        userId: req.user.id
      },
      include: {
        qrCode: true
      }
    });

    if (!vehicle || !vehicle.qrCode) {
      return next(new AppError('Vehicle not found', 404));
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get analytics data
    const analytics = await prisma.analytics.findMany({
      where: {
        qrCodeId: vehicle.qrCode.id,
        createdAt: {
          gte: startDate
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Get call statistics
    const callStats = await prisma.call.groupBy({
      by: ['callStatus'],
      where: {
        qrCodeId: vehicle.qrCode.id,
        callTime: {
          gte: startDate
        }
      },
      _count: true
    });

    // Daily scan trend
    const dailyScans = await prisma.$queryRaw`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM analytics
      WHERE qr_code_id = ${vehicle.qrCode.id}
        AND event_type = 'scan'
        AND created_at >= ${startDate}
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;

    res.status(200).json({
      status: 'success',
      data: {
        totalScans: vehicle.qrCode.totalScans,
        analytics,
        callStats,
        dailyScans
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { userId: req.user.id },
      include: {
        qrCode: {
          include: {
            calls: true
          }
        }
      }
    });

    const totalVehicles = vehicles.length;
    const totalScans = vehicles.reduce((sum, v) => sum + (v.qrCode?.totalScans || 0), 0);
    const totalCalls = vehicles.reduce((sum, v) => sum + (v.qrCode?.calls?.length || 0), 0);

    const recentActivity = await prisma.analytics.findMany({
      where: {
        qrCode: {
          vehicle: {
            userId: req.user.id
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        qrCode: {
          include: {
            vehicle: {
              select: {
                vehicleNo: true
              }
            }
          }
        }
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        totalVehicles,
        totalScans,
        totalCalls,
        recentActivity
      }
    });
  } catch (error) {
    next(error);
  }
};
