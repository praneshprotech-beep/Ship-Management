import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

const SHIPMENT_STATUSES = [
  'Created',
  'Container Assigned',
  'Picked Up',
  'At Origin Port',
  'Departed',
  'In Transit',
  'Arrived at Destination Port',
  'Customs Clearance',
  'Out for Delivery',
  'Delivered',
];

export function AdminShipments() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [form, setForm] = useState({ status: '', location: '', description: '' });

  const fetchShipments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/shipments', { params: { limit: 50 } });
      setShipments(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const openUpdate = (s) => {
    const idx = SHIPMENT_STATUSES.indexOf(s.currentStatus);
    const nextStatus = SHIPMENT_STATUSES[Math.min(idx + 1, SHIPMENT_STATUSES.length - 1)];
    setUpdating(s);
    setForm({ status: nextStatus, location: s.origin, description: `Updated to ${nextStatus}` });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/shipments/${updating._id}/status`, form);
      setUpdating(null);
      fetchShipments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (shipments.length === 0) return <EmptyState title="No shipments yet" />;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Shipment ID</th>
              <th className="px-4 py-3">Tracking #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Route</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shipments.map((s) => (
              <tr key={s._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">{s.shipmentId}</td>
                <td className="px-4 py-3 font-mono text-xs text-sky-700">{s.trackingNumber}</td>
                <td className="px-4 py-3 text-slate-700">{s.customer?.fullName}</td>
                <td className="px-4 py-3 text-slate-600">{s.origin} → {s.destination}</td>
                <td className="px-4 py-3"><StatusBadge status={s.currentStatus} /></td>
                <td className="px-4 py-3 text-right">
                  {s.currentStatus !== 'Delivered' && (
                    <button
                      onClick={() => openUpdate(s)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Update Status
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {updating && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Update Shipment {updating.shipmentId}</h3>
            <form onSubmit={handleUpdate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Next Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
                  {SHIPMENT_STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Current Port / Location</label>
                <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea required rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setUpdating(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-sky-600 text-white text-sm font-semibold">
                  Save Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
