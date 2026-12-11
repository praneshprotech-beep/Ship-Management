import { useEffect, useState } from 'react';
import {
  Container,
  Users,
  ClipboardList,
  Ship,
  DollarSign,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const PIE_COLORS = ['#0284c7', '#f59e0b', '#10b981', '#0f172a', '#f97316'];

export function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/dashboard/stats'), api.get('/dashboard/revenue')])
      .then(([statsRes, revRes]) => {
        setStats(statsRes.data.data);
        setRevenue(revRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Containers" value={stats?.totalContainers || 0} subtitle={`${stats?.availableContainers || 0} Available`} icon={Container} accent="navy" />
        <StatCard title="Total Bookings" value={stats?.totalBookings || 0} subtitle={`${stats?.pendingBookings || 0} Pending Review`} icon={ClipboardList} accent="orange" />
        <StatCard title="Active Shipments" value={stats?.activeShipments || 0} subtitle={`${stats?.completedDeliveries || 0} Delivered`} icon={Ship} accent="ocean" />
        <StatCard title="Total Revenue" value={`$${stats?.totalRevenue || 0}`} subtitle={`${stats?.totalCustomers || 0} Customers`} icon={DollarSign} accent="emerald" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Monthly Revenue</h2>
          <div className="h-64">
            {revenue.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No revenue transactions recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenue}>
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-4">Container Status</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.containerStatusDist || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {(stats?.containerStatusDist || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-3">Recent Bookings</h2>
          <div className="divide-y divide-slate-100 text-sm">
            {stats?.recentBookings?.map((b) => (
              <div key={b._id} className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{b.bookingId}</p>
                  <p className="text-xs text-slate-500">{b.customer?.fullName} • {b.container?.containerNumber}</p>
                </div>
                <StatusBadge status={b.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="font-semibold text-slate-900 mb-3">Recent Customers</h2>
          <div className="divide-y divide-slate-100 text-sm">
            {stats?.recentCustomers?.map((c) => (
              <div key={c._id} className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-900">{c.fullName}</p>
                  <p className="text-xs text-slate-500">{c.email}</p>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
