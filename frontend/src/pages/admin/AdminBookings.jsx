import { useEffect, useState } from 'react';
import { Check, X, Ship } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings', { params: { status: statusFilter, limit: 50 } });
      setBookings(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleDecision = async (id, status) => {
    const rejectionReason = status === 'Rejected' ? window.prompt('Rejection reason:') || 'Rejected by admin' : '';
    await api.patch(`/bookings/${id}/status`, { status, rejectionReason });
    fetchBookings();
  };

  const handleCreateShipment = async (bookingId) => {
    const assignedVessel = window.prompt('Assigned Vessel Name (optional):') || '';
    try {
      await api.post('/shipments', { bookingId, assignedVessel });
      alert('Shipment created successfully!');
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create shipment');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Awaiting Payment">Awaiting Payment</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {bookings.length === 0 ? (
        <EmptyState title="No bookings found" />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Container</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{b.bookingId}</td>
                  <td className="px-4 py-3 text-slate-700">{b.customer?.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{b.container?.containerNumber}</td>
                  <td className="px-4 py-3 text-slate-600">{b.pickupLocation} → {b.destination}</td>
                  <td className="px-4 py-3 font-medium">${b.estimatedPrice}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {b.status === 'Pending' && (
                      <>
                        <button
                          onClick={() => handleDecision(b._id, 'Approved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white text-xs font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => handleDecision(b._id, 'Rejected')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-semibold"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </>
                    )}
                    {b.status === 'Confirmed' && (
                      <button
                        onClick={() => handleCreateShipment(b._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-600 text-white text-xs font-semibold"
                      >
                        <Ship className="w-3.5 h-3.5" /> Create Shipment
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
