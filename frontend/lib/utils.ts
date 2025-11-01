/**
 * Utility Functions
 * Created by: Soumya Suman Kar
 */

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format date to readable string
 */
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format date to relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  
  return formatDate(date);
}

/**
 * Format currency
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Truncate text
 */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

/**
 * Generate QR download URL
 */
export function getQRDownloadUrl(qrId: string): string {
  return `${process.env.NEXT_PUBLIC_API_URL}/qr-codes/${qrId}.png`;
}

/**
 * Validate vehicle number format
 */
export function validateVehicleNo(vehicleNo: string): boolean {
  // Basic validation - can be customized based on region
  return /^[A-Z0-9]{3,10}$/.test(vehicleNo.toUpperCase());
}

/**
 * Validate phone number format
 */
export function validatePhone(phone: string): boolean {
  return /^\+?[1-9]\d{9,14}$/.test(phone);
}

/**
 * Copy to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy:', error);
    return false;
  }
}

/**
 * Download file
 */
export function downloadFile(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Format call duration
 */
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Get plan color
 */
export function getPlanColor(planType: string): string {
  const colors: Record<string, string> = {
    FREE: 'text-gray-500',
    BASIC: 'text-blue-500',
    PREMIUM: 'text-purple-500',
    LIFETIME: 'text-gold-500',
  };
  return colors[planType] || 'text-gray-500';
}

/**
 * Get call status color
 */
export function getCallStatusColor(status: string): string {
  const colors: Record<string, string> = {
    COMPLETED: 'text-green-500',
    FAILED: 'text-red-500',
    NO_ANSWER: 'text-yellow-500',
    IN_PROGRESS: 'text-blue-500',
    INITIATED: 'text-blue-400',
  };
  return colors[status] || 'text-gray-500';
}
