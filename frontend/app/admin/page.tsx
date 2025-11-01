/**
 * Admin Dashboard
 * Created by: Soumya Suman Kar
 */

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Users,
  Car,
  DollarSign,
  Activity,
  TrendingUp,
  Shield,
  Ban,
  CheckCircle,
  XCircle,
  Search,
  Filter
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/lib/store';
import { api } from '@/lib/api';
import { formatDate, formatCurrency, formatRelativeTime } from '@/lib/utils';

export default function AdminPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'payments' | 'logs'>('overview');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
    if (!user?.isAdmin) {
      toast.error('Access denied. Admin privileges required.');
      router.push('/dashboard');
      return;
    }
    loadAdminData();
  }, [isAuthenticated, user]);

  const loadAdminData = async () => {
    try {
      const [statsRes, usersRes, logsRes] = await Promise.all([
        api.admin.getStats(),
        api.admin.getUsers(1, 10),
        api.admin.getAuditLogs(1, 20)
      ]);

      setStats(statsRes.data.data.stats);
      setUsers(usersRes.data.data.users);
      setPayments(statsRes.data.data.recentPayments || []);
      setAuditLogs(logsRes.data.data.logs);
    } catch (error: any) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string) => {
    try {
      await api.admin.toggleUserStatus(userId);
      await loadAdminData();
      toast.success('User status updated');
    } catch (error: any) {
      toast.error('Failed to update user status');
    }
  };

  const handleRevokeQR = async (qrId: string) => {
    if (!confirm('Are you sure you want to revoke this QR code?')) return;

    try {
      await api.admin.revokeQR(qrId);
      toast.success('QR code revoked');
    } catch (error: any) {
      toast.error('Failed to revoke QR code');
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
            Admin <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-gray-400">System overview and management</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <StatsCard
            icon={<Users className="h-6 w-6 text-blue-500" />}
            title="Total Users"
            value={stats?.totalUsers || 0}
            color="blue"
          />
          <StatsCard
            icon={<Car className="h-6 w-6 text-purple-500" />}
            title="Total Vehicles"
            value={stats?.totalVehicles || 0}
            color="purple"
          />
          <StatsCard
            icon={<Activity className="h-6 w-6 text-green-500" />}
            title="Total Calls"
            value={stats?.totalCalls || 0}
            color="green"
          />
          <StatsCard
            icon={<TrendingUp className="h-6 w-6 text-yellow-500" />}
            title="QR Codes"
            value={stats?.totalQRCodes || 0}
            color="yellow"
          />
          <StatsCard
            icon={<DollarSign className="h-6 w-6 text-emerald-500" />}
            title="Revenue"
            value={formatCurrency(parseFloat(stats?.totalRevenue || 0))}
            color="emerald"
          />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <TabButton
            active={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            icon={<Activity className="h-4 w-4" />}
            label="Overview"
          />
          <TabButton
            active={activeTab === 'users'}
            onClick={() => setActiveTab('users')}
            icon={<Users className="h-4 w-4" />}
            label="Users"
          />
          <TabButton
            active={activeTab === 'payments'}
            onClick={() => setActiveTab('payments')}
            icon={<DollarSign className="h-4 w-4" />}
            label="Payments"
          />
          <TabButton
            active={activeTab === 'logs'}
            onClick={() => setActiveTab('logs')}
            icon={<Shield className="h-4 w-4" />}
            label="Audit Logs"
          />
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <OverviewTab payments={payments} />
        )}

        {activeTab === 'users' && (
          <UsersTab users={users} onToggleStatus={handleToggleUserStatus} />
        )}

        {activeTab === 'payments' && (
          <PaymentsTab payments={payments} />
        )}

        {activeTab === 'logs' && (
          <AuditLogsTab logs={auditLogs} />
        )}
      </div>
    </div>
  );
}

// Components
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
      <p className="text-2xl font-bold">{value}</p>
    </motion.div>
  );
}

function TabButton({ active, onClick, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
        active
          ? 'bg-blue-600 text-white'
          : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function OverviewTab({ payments }: any) {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Recent Payments */}
      <div className="glass-dark rounded-xl p-6">
        <h3 className="text-xl font-bold mb-4">Recent Payments</h3>
        <div className="space-y-3">
          {payments.slice(0, 5).map((payment: any) => (
            <div key={payment.id} className="flex justify-between items-center py-3 border-b border-gray-700 last:border-0">
              <div>
                <p className="font-medium">{payment.user?.name}</p>
                <p className="text-sm text-gray-400">{payment.planType}</p>
              </div>
              <div className="text-right">
                <p className="font-bold">${payment.amount}</p>
                <p className="text-xs text-gray-500">{formatRelativeTime(payment.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* System Health */}
      <div className="glass-dark rounded-xl p-6">
        <h3 className="text-xl font-bold mb-4">System Health</h3>
        <div className="space-y-4">
          <HealthItem label="API Server" status="operational" />
          <HealthItem label="Database" status="operational" />
          <HealthItem label="Twilio Service" status="operational" />
          <HealthItem label="Stripe Service" status="operational" />
        </div>
      </div>
    </div>
  );
}

function HealthItem({ label, status }: any) {
  const isOperational = status === 'operational';
  return (
    <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
      <span className="font-medium">{label}</span>
      <div className="flex items-center gap-2">
        {isOperational ? (
          <>
            <CheckCircle className="h-5 w-5 text-green-500" />
            <span className="text-sm text-green-500">Operational</span>
          </>
        ) : (
          <>
            <XCircle className="h-5 w-5 text-red-500" />
            <span className="text-sm text-red-500">Down</span>
          </>
        )}
      </div>
    </div>
  );
}

function UsersTab({ users, onToggleStatus }: any) {
  return (
    <div className="glass-dark rounded-xl p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Users Management</h3>
        <div className="flex gap-2">
          <button className="btn-secondary text-sm">
            <Search className="h-4 w-4 mr-2 inline" />
            Search
          </button>
          <button className="btn-secondary text-sm">
            <Filter className="h-4 w-4 mr-2 inline" />
            Filter
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="text-left py-3 px-4">User</th>
              <th className="text-left py-3 px-4">Email</th>
              <th className="text-left py-3 px-4">Vehicles</th>
              <th className="text-left py-3 px-4">Joined</th>
              <th className="text-left py-3 px-4">Status</th>
              <th className="text-left py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user: any) => (
              <tr key={user.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                <td className="py-3 px-4 font-medium">{user.name}</td>
                <td className="py-3 px-4 text-gray-400">{user.email}</td>
                <td className="py-3 px-4">{user._count?.vehicles || 0}</td>
                <td className="py-3 px-4 text-sm text-gray-500">
                  {formatDate(user.createdAt)}
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    user.isActive ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'
                  }`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <button
                    onClick={() => onToggleStatus(user.id)}
                    className="text-sm text-blue-500 hover:text-blue-400"
                  >
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaymentsTab({ payments }: any) {
  return (
    <div className="glass-dark rounded-xl p-6">
      <h3 className="text-xl font-bold mb-6">Payment History</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="text-left py-3 px-4">User</th>
              <th className="text-left py-3 px-4">Plan</th>
              <th className="text-left py-3 px-4">Amount</th>
              <th className="text-left py-3 px-4">Status</th>
              <th className="text-left py-3 px-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment: any) => (
              <tr key={payment.id} className="border-b border-gray-800">
                <td className="py-3 px-4">{payment.user?.name}</td>
                <td className="py-3 px-4">{payment.planType}</td>
                <td className="py-3 px-4 font-bold">${payment.amount}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    payment.status === 'SUCCEEDED'
                      ? 'bg-green-500/20 text-green-500'
                      : 'bg-yellow-500/20 text-yellow-500'
                  }`}>
                    {payment.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-sm text-gray-500">
                  {formatDate(payment.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AuditLogsTab({ logs }: any) {
  return (
    <div className="glass-dark rounded-xl p-6">
      <h3 className="text-xl font-bold mb-6">Audit Logs</h3>
      <div className="space-y-3">
        {logs.map((log: any) => (
          <div key={log.id} className="p-4 bg-gray-800/50 rounded-lg">
            <div className="flex justify-between items-start mb-2">
              <span className="font-medium">{log.action}</span>
              <span className="text-xs text-gray-500">{formatRelativeTime(log.createdAt)}</span>
            </div>
            <div className="text-sm text-gray-400">
              <p>Entity: {log.entityType} {log.entityId && `(${log.entityId.slice(0, 8)}...)`}</p>
              <p>IP: {log.ipAddress || 'N/A'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
