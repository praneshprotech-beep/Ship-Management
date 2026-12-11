import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const INITIAL_FORM = {
  containerNumber: '',
  containerType: 'Standard',
  containerSize: '20 Feet',
  capacity: '28,200 kg',
  currentLocation: '',
  condition: 'Good',
  status: 'Available',
  baseRatePerDay: 150,
  description: '',
};

export function AdminContainers() {
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');

  const fetchContainers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/containers', { params: { limit: 100 } });
      setContainers(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContainers();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({
      containerNumber: c.containerNumber,
      containerType: c.containerType,
      containerSize: c.containerSize,
      capacity: c.capacity,
      currentLocation: c.currentLocation,
      condition: c.condition,
      status: c.status,
      baseRatePerDay: c.baseRatePerDay,
      description: c.description || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/containers/${editingId}`, form);
      } else {
        await api.post('/containers', form);
      }
      setModalOpen(false);
      fetchContainers();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this container?')) return;
    try {
      await api.delete(`/containers/${id}`);
      fetchContainers();
    } catch (err) {
      alert(err.response?.data?.message || 'Cannot delete container');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> Add Container
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Container #</th>
              <th className="px-4 py-3">Type / Size</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Rate/Day</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {containers.map((c) => (
              <tr key={c._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">{c.containerNumber}</td>
                <td className="px-4 py-3 text-slate-600">{c.containerType} • {c.containerSize}</td>
                <td className="px-4 py-3 text-slate-600">{c.currentLocation}</td>
                <td className="px-4 py-3 font-medium text-slate-900">${c.baseRatePerDay}</td>
                <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button onClick={() => openEdit(c)} className="p-1.5 rounded text-slate-600 hover:bg-slate-100">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(c._id)} className="p-1.5 rounded text-rose-600 hover:bg-rose-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900">{editingId ? 'Edit Container' : 'Add Container'}</h3>
            {error && <p className="text-sm text-rose-600 bg-rose-50 p-2.5 rounded-lg">{error}</p>}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Container Number</label>
                  <input required value={form.containerNumber} onChange={(e) => setForm({ ...form, containerNumber: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Rate / Day ($)</label>
                  <input required type="number" value={form.baseRatePerDay} onChange={(e) => setForm({ ...form, baseRatePerDay: Number(e.target.value) })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
                  <select value={form.containerType} onChange={(e) => setForm({ ...form, containerType: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
                    <option value="Standard">Standard</option>
                    <option value="High Cube">High Cube</option>
                    <option value="Refrigerated">Refrigerated</option>
                    <option value="Open Top">Open Top</option>
                    <option value="Flat Rack">Flat Rack</option>
                    <option value="Tank Container">Tank Container</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Size</label>
                  <select value={form.containerSize} onChange={(e) => setForm({ ...form, containerSize: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
                    <option value="20 Feet">20 Feet</option>
                    <option value="40 Feet">40 Feet</option>
                    <option value="40 Feet High Cube">40 Feet High Cube</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity</label>
                  <input required value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Booked">Booked</option>
                    <option value="In Transit">In Transit</option>
                    <option value="Under Maintenance">Under Maintenance</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Current Location</label>
                <input required value={form.currentLocation} onChange={(e) => setForm({ ...form, currentLocation: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-sky-600 text-white text-sm font-semibold">
                  {editingId ? 'Save Changes' : 'Create Container'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
