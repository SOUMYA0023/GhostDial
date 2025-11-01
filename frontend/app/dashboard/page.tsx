/**
 * User Dashboard
 * Created by: Soumya Suman Kar
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Car, 
  QrCode, 
  Phone, 
  TrendingUp, 
  Plus,
  Download,
  Eye,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Calendar,
  Activity
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '@/components/Navbar';
import { useAuthStore, useVehicleStore } from '@/lib/store';
import { api } from '@/lib/api';
import { formatDate, formatRelativeTime, getPlanColor, downloadFile } from '@/lib/utils';
import { QRCodeSVG } from 'qrcode.react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const { vehicles, setVehicles } = useVehicleStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAddVehicle, setShowAddVehicle] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    loadDashboardData();
  }, [isAuthenticated]);

  const loadDashboardData = async () => {
    try {
      const [vehiclesRes, statsRes] = await Promise.all([
        api.vehicles.getAll(),
        api.analytics.getDashboard()
      ]);
      setVehicles(vehiclesRes.data.data.vehicles);
      setStats(statsRes.data.data);
    } catch (error: any) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    if (!confirm('Are you sure you want to delete this vehicle?')) return;
    
    try {
      await api.vehicles.delete(id);
      setVehicles(vehicles.filter(v => v.id !== id));
      toast.success('Vehicle deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete vehicle');
    }
  };

  const handleToggleQR = async (id: string) => {
    try {
      await api.vehicles.toggleQR(id);
      await loadDashboardData();
      toast.success('QR status updated');
    } catch (error: any) {
      toast.error('Failed to update QR status');
    }
  };

  const handleDownloadQR = (qrUrl: string, vehicleNo: string) => {
    const canvas = document.getElementById(`qr-${vehicleNo}`) as HTMLCanvasElement;
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      downloadFile(url, `ghost-dial-${vehicleNo}.png`);
      toast.success('QR code downloaded');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
      <Navbar />
      
      <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, <span className="gradient-text">{user?.name}</span>
          </h1>
          <p className="text-gray-400">Manage your vehicles and track analytics</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            icon={<Car className="h-6 w-6 text-blue-500" />}
            title="Total Vehicles"
            value={stats?.totalVehicles || 0}
            color="blue"
          />
          <StatsCard
            icon={<QrCode className="h-6 w-6 text-purple-500" />}
            title="QR Scans"
            value={stats?.totalScans || 0}
            color="purple"
          />
          <StatsCard
            icon={<Phone className="h-6 w-6 text-green-500" />}
            title="Total Calls"
            value={stats?.totalCalls || 0}
            color="green"
          />
          <StatsCard
            icon={<TrendingUp className="h-6 w-6 text-yellow-500" />}
            title="Active QR Codes"
            value={vehicles.filter(v => v.qrCode?.isActive).length}
            color="yellow"
          />
        </div>

        {/* Add Vehicle Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowAddVehicle(!showAddVehicle)}
            className="btn-primary"
          >
            <Plus className="inline h-5 w-5 mr-2" />
            Add Vehicle
          </button>
        </div>

        {/* Add Vehicle Form */}
        {showAddVehicle && (
          <AddVehicleForm 
            onSuccess={() => {
              setShowAddVehicle(false);
              loadDashboardData();
            }}
            onCancel={() => setShowAddVehicle(false)}
          />
        )}

        {/* Vehicles List */}
        {vehicles.length === 0 ? (
          <div className="glass-dark rounded-2xl p-12 text-center">
            <Car className="h-16 w-16 mx-auto mb-4 text-gray-600" />
            <h3 className="text-2xl font-semibold mb-2">No Vehicles Yet</h3>
            <p className="text-gray-400 mb-6">Add your first vehicle to get started</p>
            <button onClick={() => setShowAddVehicle(true)} className="btn-primary">
              Add Vehicle
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {vehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onDelete={handleDeleteVehicle}
                onToggleQR={handleToggleQR}
                onDownloadQR={handleDownloadQR}
              />
            ))}
          </div>
        )}

        {/* Recent Activity */}
        {stats?.recentActivity && stats.recentActivity.length > 0 && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
            <div className="glass-dark rounded-2xl p-6">
              <div className="space-y-4">
                {stats.recentActivity.map((activity: any, index: number) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-gray-700 last:border-0">
                    <div className="flex items-center gap-3">
                      <Activity className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium">{activity.eventType}</p>
                        <p className="text-sm text-gray-400">
                          Vehicle: {activity.qrCode?.vehicle?.vehicleNo}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatRelativeTime(activity.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Stats Card Component
function StatsCard({ icon, title, value, color }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-dark rounded-xl p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg bg-${color}-500/20`}>
          {icon}
        </div>
      </div>
      <h3 className="text-gray-400 text-sm mb-1">{title}</h3>
      <p className="text-3xl font-bold">{value}</p>
    </motion.div>
  );
}

// Vehicle Card Component
function VehicleCard({ vehicle, onDelete, onToggleQR, onDownloadQR }: any) {
  const [showQR, setShowQR] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-dark rounded-xl p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-blue-500/20">
            <Car className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold">{vehicle.vehicleNo}</h3>
            <p className="text-sm text-gray-400">
              {vehicle.model} {vehicle.color && `• ${vehicle.color}`}
            </p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPlanColor(vehicle.qrCode?.planType)}`}>
          {vehicle.qrCode?.planType || 'FREE'}
        </span>
      </div>

      {/* QR Code Stats */}
      {vehicle.qrCode && (
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-gray-800/50 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-1">Total Scans</p>
            <p className="text-2xl font-bold">{vehicle.qrCode.totalScans || 0}</p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-3">
            <p className="text-xs text-gray-400 mb-1">Last Scan</p>
            <p className="text-sm font-medium">
              {vehicle.qrCode.lastScannedAt 
                ? formatRelativeTime(vehicle.qrCode.lastScannedAt)
                : 'Never'}
            </p>
          </div>
        </div>
      )}

      {/* QR Code Display */}
      {showQR && vehicle.qrCode && (
        <div className="mb-4 p-4 bg-white rounded-lg">
          <QRCodeSVG
            id={`qr-${vehicle.vehicleNo}`}
            value={vehicle.qrCode.qrUrl}
            size={200}
            level="H"
            className="mx-auto"
          />
          <p className="text-center text-xs text-gray-600 mt-2">
            {vehicle.qrCode.qrUrl}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setShowQR(!showQR)}
          className="flex-1 btn-secondary text-sm py-2"
        >
          <Eye className="inline h-4 w-4 mr-1" />
          {showQR ? 'Hide' : 'View'} QR
        </button>
        {vehicle.qrCode && (
          <>
            <button
              onClick={() => onDownloadQR(vehicle.qrCode.qrUrl, vehicle.vehicleNo)}
              className="flex-1 btn-secondary text-sm py-2"
            >
              <Download className="inline h-4 w-4 mr-1" />
              Download
            </button>
            <button
              onClick={() => onToggleQR(vehicle.id)}
              className={`flex-1 text-sm py-2 px-4 rounded-lg transition-all ${
                vehicle.qrCode.isActive
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              {vehicle.qrCode.isActive ? (
                <>
                  <ToggleRight className="inline h-4 w-4 mr-1" />
                  Active
                </>
              ) : (
                <>
                  <ToggleLeft className="inline h-4 w-4 mr-1" />
                  Inactive
                </>
              )}
            </button>
          </>
        )}
        <button
          onClick={() => onDelete(vehicle.id)}
          className="btn-secondary text-sm py-2 text-red-500 hover:bg-red-500/20"
        >
          <Trash2 className="inline h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}

// Add Vehicle Form Component
function AddVehicleForm({ onSuccess, onCancel }: any) {
  const [formData, setFormData] = useState({
    vehicleNo: '',
    model: '',
    color: '',
    planType: 'FREE'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.vehicles.register(formData);
      toast.success('Vehicle added successfully!');
      onSuccess();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add vehicle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      className="glass-dark rounded-xl p-6 mb-6"
    >
      <h3 className="text-xl font-bold mb-4">Add New Vehicle</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Vehicle Number *
            </label>
            <input
              type="text"
              required
              value={formData.vehicleNo}
              onChange={(e) => setFormData({ ...formData, vehicleNo: e.target.value.toUpperCase() })}
              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="ABC1234"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Model
            </label>
            <input
              type="text"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="Tesla Model 3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Color
            </label>
            <input
              type="text"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="Blue"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Plan Type
            </label>
            <select
              value={formData.planType}
              onChange={(e) => setFormData({ ...formData, planType: e.target.value })}
              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="FREE">Free</option>
              <option value="BASIC">Basic</option>
              <option value="PREMIUM">Premium</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 btn-primary disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Add Vehicle'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </motion.div>
  );
}
