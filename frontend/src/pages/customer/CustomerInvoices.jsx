import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export function CustomerInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/invoices')
      .then((res) => setInvoices(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (invoice) => {
    const res = await api.get(`/invoices/${invoice._id}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${invoice.invoiceNumber}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  if (loading) return <LoadingSpinner />;
  if (invoices.length === 0) return <EmptyState title="No invoices yet" />;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Invoice #</th>
            <th className="px-4 py-3">Booking</th>
            <th className="px-4 py-3">Route</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">PDF</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {invoices.map((inv) => (
            <tr key={inv._id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-semibold text-slate-900">{inv.invoiceNumber}</td>
              <td className="px-4 py-3 text-slate-600">{inv.booking?.bookingId || '-'}</td>
              <td className="px-4 py-3 text-slate-600">{inv.origin} → {inv.destination}</td>
              <td className="px-4 py-3 font-semibold text-slate-900">${inv.totalAmount}</td>
              <td className="px-4 py-3"><StatusBadge status={inv.paymentStatus} /></td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => handleDownload(inv)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
