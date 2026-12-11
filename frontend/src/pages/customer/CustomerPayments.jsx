import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export function CustomerPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/payments/my-payments')
      .then((res) => setPayments(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (payments.length === 0) return <EmptyState title="No payments yet" />;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Booking</th>
            <th className="px-4 py-3">Transaction Ref</th>
            <th className="px-4 py-3">Method</th>
            <th className="px-4 py-3">Amount</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {payments.map((p) => (
            <tr key={p._id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-semibold text-slate-900">{p.booking?.bookingId || '-'}</td>
              <td className="px-4 py-3 font-mono text-xs text-slate-600">{p.transactionReference || p.providerOrderId}</td>
              <td className="px-4 py-3 text-slate-600">{p.paymentMethod}{p.isSimulated ? ' (Sim)' : ''}</td>
              <td className="px-4 py-3 font-semibold text-slate-900">${p.amount}</td>
              <td className="px-4 py-3 text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</td>
              <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
