import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Ship, CheckCircle2, CreditCard, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export function CustomerOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/stats')
      .then((res) => setStats(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Bookings" value={stats?.totalBookings || 0} icon={ClipboardList} accent="navy" />
        <StatCard title="Active Shipments" value={stats?.activeShipments || 0} icon={Ship} accent="ocean" />
        <StatCard title="Completed" value={stats?.completedShipments || 0} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Pending Payments" value={stats?.pendingPayments || 0} icon={CreditCard} accent="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Recent Bookings</h2>
            <Link to="/customer/bookings" className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {stats?.recentBookings?.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No bookings yet. Browse containers to start.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats?.recentBookings?.map((b) => (
                <div key={b._id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{b.bookingId}</p>
                    <p className="text-xs text-slate-500">{b.pickupLocation} → {b.destination}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Latest Shipment Updates</h2>
            <Link to="/customer/shipments" className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {stats?.recentShipments?.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No active shipments yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats?.recentShipments?.map((s) => (
                <div key={s._id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{s.trackingNumber}</p>
                    <p className="text-xs text-slate-500">{s.origin} → {s.destination}</p>
                  </div>
                  <StatusBadge status={s.currentStatus} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
