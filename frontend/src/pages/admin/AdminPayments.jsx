import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/payments')
      .then((res) => setPayments(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (payments.length === 0) return <EmptyState title="No payment records yet" />;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Booking</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Method</th>
            <th className="px-4 py-3">Reference</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {payments.map((p) => (
            <tr key={p._id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-semibold text-slate-900">{p.booking?.bookingId || '-'}</td>
              <td className="px-4 py-3 text-slate-700">{p.customer?.fullName || '-'}</td>
              <td className="px-4 py-3 text-slate-600">{p.paymentMethod}</td>
              <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.transactionReference || p.providerOrderId}</td>
              <td className="px-4 py-3 font-semibold text-slate-900">${p.amount}</td>
              <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
