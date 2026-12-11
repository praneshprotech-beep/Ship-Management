import { useEffect, useState } from 'react';
import { CreditCard, XCircle, AlertTriangle } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payModal, setPayModal] = useState(null);
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings/my-bookings');
      setBookings(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    await api.patch(`/bookings/${id}/cancel`);
    fetchBookings();
  };

  const initiatePayment = async (booking) => {
    try {
      const res = await api.post('/payments/create-order', { bookingId: booking._id });
      setPayModal({ booking, orderData: res.data.data });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not initiate payment');
    }
  };

  const confirmSimulatedPayment = async () => {
    if (!payModal) return;
    setPaying(true);
    try {
      await api.post('/payments/verify', {
        paymentId: payModal.orderData.payment._id,
        simulateSuccess: true,
      });
      setPayModal(null);
      setMessage('Payment confirmed and invoice generated!');
      fetchBookings();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Payment verification failed');
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      {message && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {message}
        </div>
      )}

      {bookings.length === 0 ? (
        <EmptyState title="No bookings found" description="Browse available containers to create your first booking." />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">Container</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Est. Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">{b.bookingId}</td>
                  <td className="px-4 py-3 text-slate-600">{b.container?.containerNumber || '-'}</td>
                  <td className="px-4 py-3 text-slate-600">{b.pickupLocation} → {b.destination}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">${b.estimatedPrice}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                  <td className="px-4 py-3 text-right space-x-2">
                    {b.status === 'Awaiting Payment' && (
                      <button
                        onClick={() => initiatePayment(b)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Pay Now
                      </button>
                    )}
                    {['Pending', 'Approved', 'Awaiting Payment'].includes(b.status) && (
                      <button
                        onClick={() => handleCancel(b._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {payModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Complete Booking Payment</h3>
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Development Payment Simulator:</strong> Razorpay credentials are not configured. This simulates a verified payment for testing.
              </span>
            </div>
            <div className="text-sm space-y-1 text-slate-600">
              <p>Booking: <strong>{payModal.booking.bookingId}</strong></p>
              <p>Order ID: <strong>{payModal.orderData.orderId}</strong></p>
              <p>Amount: <strong className="text-slate-900 text-base">${payModal.orderData.amount}</strong></p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setPayModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={confirmSimulatedPayment}
                disabled={paying}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
              >
                {paying ? 'Processing...' : 'Confirm Simulated Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
