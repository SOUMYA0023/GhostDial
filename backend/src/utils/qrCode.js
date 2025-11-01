/**
 * QR Code Generation Utilities
 * Created by: Soumya Suman Kar
 */

import QRCode from 'qrcode';
import fs from 'fs/promises';
import path from 'path';
import { config } from '../config/index.js';

/**
 * Generate QR code for vehicle
 */
export const generateQRCode = async (qrId, vehicleId) => {
  try {
    // Create QR codes directory if it doesn't exist
    const qrDir = path.resolve(config.qr.storageDir);
    await fs.mkdir(qrDir, { recursive: true });

    // Generate QR code URL
    const scanUrl = `${config.qr.baseUrl}/scan/${qrId}`;
    
    // QR code options
    const qrOptions = {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 500
    };

    // Generate QR code image
    const qrImagePath = path.join(qrDir, `${qrId}.png`);
    await QRCode.toFile(qrImagePath, scanUrl, qrOptions);

    return {
      qrUrl: scanUrl,
      qrImagePath: qrImagePath,
      qrImagePublicPath: `/qr-codes/${qrId}.png`
    };
  } catch (error) {
    console.error('QR Code Generation Error:', error);
    throw new Error('Failed to generate QR code');
  }
};

/**
 * Generate premium QR code with custom styling
 */
export const generatePremiumQRCode = async (qrId, vehicleId, customOptions = {}) => {
  try {
    const qrDir = path.resolve(config.qr.storageDir);
    await fs.mkdir(qrDir, { recursive: true });

    const scanUrl = `${config.qr.baseUrl}/scan/${qrId}`;
    
    const qrOptions = {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 1.0,
      margin: 3,
      color: {
        dark: customOptions.darkColor || '#1a1a1a',
        light: customOptions.lightColor || '#FFFFFF'
      },
      width: customOptions.size || 800
    };

    const qrImagePath = path.join(qrDir, `${qrId}_premium.png`);
    await QRCode.toFile(qrImagePath, scanUrl, qrOptions);

    return {
      qrUrl: scanUrl,
      qrImagePath: qrImagePath,
      qrImagePublicPath: `/qr-codes/${qrId}_premium.png`
    };
  } catch (error) {
    console.error('Premium QR Code Generation Error:', error);
    throw new Error('Failed to generate premium QR code');
  }
};

/**
 * Delete QR code file
 */
export const deleteQRCode = async (qrImagePath) => {
  try {
    if (qrImagePath) {
      await fs.unlink(qrImagePath);
    }
  } catch (error) {
    console.error('QR Code Deletion Error:', error);
  }
};

/**
 * Validate QR code ID format
 */
export const validateQRId = (qrId) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(qrId);
};
