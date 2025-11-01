/**
 * QR Scan Page - Anonymous Call Interface
 * Created by: Soumya Suman Kar
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Car, Phone, Shield, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { api } from '@/lib/api';

export default function ScanPage() {
  const params = useParams();
  const qrId = params?.qrId as string;
  
  const [qrData, setQrData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [callerPhone, setCallerPhone] = useState('');
  const [calling, setCalling] = useState(false);
  const [callInitiated, setCallInitiated] = useState(false);

  useEffect(() => {
    if (qrId) {
      loadQRData();
    }
  }, [qrId]);

  const loadQRData = async () => {
    try {
      const response = await api.calls.scanQR(qrId);
      setQrData(response.data.data.qrCode);
    } catch (error: any) {
      setError(error.response?.data?.message || 'QR code not found or inactive');
    } finally {
      setLoading(false);
    }
  };

  const handleInitiateCall = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!callerPhone.match(/^\+?[1-9]\d{9,14}$/)) {
      toast.error('Please enter a valid phone number');
      return;
    }

    setCalling(true);

    try {
      await api.calls.initiate(qrId, { callerPhone });
      setCallInitiated(true);
      toast.success('Call initiated! You will receive a call shortly.');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to initiate call');
    } finally {
      setCalling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 flex items-center justify-center">
        <div className="text-center">
          <Loader className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-400">Loading QR code data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full glass-dark rounded-2xl p-8 text-center"
        >
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">QR Code Not Found</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <a href="/" className="btn-primary inline-block">
            Go to Homepage
          </a>
        </motion.div>
      </div>
    );
  }

  if (callInitiated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full glass-dark rounded-2xl p-8 text-center"
        >
          <div className="relative mb-6">
            <CheckCircle className="h-20 w-20 text-green-500 mx-auto" />
            <div className="absolute inset-0 blur-2xl bg-green-500/30 animate-pulse" />
          </div>
          
          <h1 className="text-3xl font-bold mb-4">Call Initiated!</h1>
          <p className="text-gray-400 mb-6">
            You will receive a call on <span className="text-white font-semibold">{callerPhone}</span> shortly.
            Please keep your phone ready.
          </p>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div className="text-left text-sm">
                <p className="font-semibold text-blue-400 mb-1">Privacy Protected</p>
                <p className="text-gray-400">
                  Both phone numbers are masked. Neither party will see the other's real number.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => {
                setCallInitiated(false);
                setCallerPhone('');
              }}
              className="w-full btn-secondary"
            >
              Call Again
            </button>
            <a href="/" className="block text-blue-500 hover:text-blue-400 transition-colors">
              Return to Homepage
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg w-full"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="relative inline-block mb-4">
            <Car className="h-16 w-16 text-blue-500" />
            <div className="absolute inset-0 blur-2xl bg-blue-500/30" />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            Contact Vehicle Owner
          </h1>
          <p className="text-gray-400">
            Call anonymously through our secure proxy system
          </p>
        </div>

        {/* Vehicle Info Card */}
        <div className="glass-dark rounded-2xl p-6 mb-6">
          <h2 className="text-sm text-gray-400 mb-3">Vehicle Information</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">Vehicle Number</span>
              <span className="font-bold text-xl">{qrData?.vehicle?.vehicleNo}</span>
            </div>
            {qrData?.vehicle?.model && (
              <div className="flex justify-between items-center py-2 border-b border-gray-700">
                <span className="text-gray-400">Model</span>
                <span className="font-semibold">{qrData.vehicle.model}</span>
              </div>
            )}
            {qrData?.vehicle?.color && (
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-400">Color</span>
                <span className="font-semibold">{qrData.vehicle.color}</span>
              </div>
            )}
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-green-400 mb-1">100% Anonymous</p>
              <p className="text-gray-400">
                Your phone number will not be shared with the vehicle owner. Both numbers are completely protected.
              </p>
            </div>
          </div>
        </div>

        {/* Call Form */}
        <form onSubmit={handleInitiateCall} className="glass-dark rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4">Initiate Call</h2>
          
          <div className="mb-6">
            <label htmlFor="phone" className="block text-sm font-medium mb-2">
              Your Phone Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="tel"
                id="phone"
                value={callerPhone}
                onChange={(e) => setCallerPhone(e.target.value)}
                placeholder="+1234567890"
                required
                className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Include country code (e.g., +1 for US)
            </p>
          </div>

          <button
            type="submit"
            disabled={calling}
            className="w-full btn-primary py-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {calling ? (
              <>
                <Loader className="inline h-5 w-5 mr-2 animate-spin" />
                Initiating Call...
              </>
            ) : (
              <>
                <Phone className="inline h-5 w-5 mr-2" />
                Call Owner Now
              </>
            )}
          </button>
        </form>

        {/* How It Works */}
        <div className="mt-6 glass-dark rounded-xl p-6">
          <h3 className="font-semibold mb-3">How It Works</h3>
          <ol className="space-y-2 text-sm text-gray-400">
            <li className="flex gap-3">
              <span className="bg-blue-500/20 text-blue-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 font-semibold">1</span>
              <span>Enter your phone number and click "Call Owner Now"</span>
            </li>
            <li className="flex gap-3">
              <span className="bg-blue-500/20 text-blue-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 font-semibold">2</span>
              <span>You'll receive a call on your number within seconds</span>
            </li>
            <li className="flex gap-3">
              <span className="bg-blue-500/20 text-blue-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 font-semibold">3</span>
              <span>Answer the call and you'll be connected to the vehicle owner</span>
            </li>
            <li className="flex gap-3">
              <span className="bg-blue-500/20 text-blue-400 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 font-semibold">4</span>
              <span>Have your conversation - both numbers stay private</span>
            </li>
          </ol>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Powered by <span className="gradient-text font-semibold">Ghost Dial</span></p>
          <p className="mt-1">Created by Soumya Suman Kar</p>
        </div>
      </motion.div>
    </div>
  );
}
