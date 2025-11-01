/**
 * Authentication Middleware
 * Created by: Soumya Suman Kar
 */

import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { AppError } from './errorHandler.js';
import prisma from '../config/database.js';

export const authenticate = async (req, res, next) => {
  try {
    // Get token from header or cookie
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return next(new AppError('Please login to access this resource', 401));
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret);

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isAdmin: true,
        isActive: true
      }
    });

    if (!user) {
      return next(new AppError('User not found', 401));
    }

    if (!user.isActive) {
      return next(new AppError('Account has been deactivated', 401));
    }

    // Check if session exists
    const session = await prisma.session.findFirst({
      where: {
        userId: user.id,
        token: token,
        expiresAt: {
          gte: new Date()
        }
      }
    });

    if (!session) {
      return next(new AppError('Session expired. Please login again', 401));
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    next(error);
  }
};

export const authorizeAdmin = (req, res, next) => {
  if (!req.user.isAdmin) {
    return next(new AppError('Access denied. Admin privileges required', 403));
  }
  next();
};
