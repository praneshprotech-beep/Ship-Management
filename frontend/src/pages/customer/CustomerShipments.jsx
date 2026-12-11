import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export function CustomerShipments() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/shipments')
      .then((res) => setShipments(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (shipments.length === 0) return <EmptyState title="No shipments yet" description="Shipments appear here once your paid booking is dispatched." />;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Shipment ID</th>
            <th className="px-4 py-3">Tracking #</th>
            <th className="px-4 py-3">Container</th>
            <th className="px-4 py-3">Route</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Track</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {shipments.map((s) => (
            <tr key={s._id} className="hover:bg-slate-50">
              <td className="px-4 py-3 font-semibold text-slate-900">{s.shipmentId}</td>
              <td className="px-4 py-3 font-mono text-xs text-sky-700">{s.trackingNumber}</td>
              <td className="px-4 py-3 text-slate-600">{s.container?.containerNumber || '-'}</td>
              <td className="px-4 py-3 text-slate-600">{s.origin} → {s.destination}</td>
              <td className="px-4 py-3"><StatusBadge status={s.currentStatus} /></td>
              <td className="px-4 py-3 text-right">
                <Link
                  to={`/track?code=${s.trackingNumber}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
                >
                  Live Track <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
