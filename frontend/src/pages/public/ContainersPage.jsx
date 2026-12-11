import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Box, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export function ContainersPage() {
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [size, setSize] = useState('');
  const [status, setStatus] = useState('Available');

  const fetchContainers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/containers', {
        params: { search, type, size, status, limit: 24 },
      });
      setContainers(res.data.data || []);
    } catch {
      setContainers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContainers();
  }, [type, size, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchContainers();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Available Containers</h1>
          <p className="mt-2 text-slate-600 text-sm">
            Browse our live container inventory and reserve units for your next shipment.
          </p>
        </div>

        {/* Filter Bar */}
        <form onSubmit={handleSearch} className="bg-white p-4 rounded-xl border border-slate-200 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by container ID or port..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <select value={type} onChange={(e) => setType(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 text-sm">
            <option value="">All Types</option>
            <option value="Standard">Standard</option>
            <option value="High Cube">High Cube</option>
            <option value="Refrigerated">Refrigerated</option>
            <option value="Open Top">Open Top</option>
            <option value="Flat Rack">Flat Rack</option>
            <option value="Tank Container">Tank Container</option>
          </select>
          <select value={size} onChange={(e) => setSize(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 text-sm">
            <option value="">All Sizes</option>
            <option value="20 Feet">20 Feet</option>
            <option value="40 Feet">40 Feet</option>
            <option value="40 Feet High Cube">40 Feet High Cube</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 text-sm">
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Reserved">Reserved</option>
            <option value="Booked">Booked</option>
            <option value="In Transit">In Transit</option>
          </select>
        </form>

        {loading ? (
          <LoadingSpinner label="Loading containers..." />
        ) : containers.length === 0 ? (
          <EmptyState title="No containers match your filters" description="Try clearing some filters to see more units." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {containers.map((c) => (
              <div key={c._id} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-sky-600 uppercase tracking-wider">{c.containerType}</span>
                      <h3 className="text-lg font-bold text-slate-900 mt-0.5">{c.containerNumber}</h3>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-slate-600">
                    <p className="flex items-center gap-2"><Box className="w-4 h-4 text-slate-400" /> {c.containerSize} • {c.capacity}</p>
                    <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {c.currentLocation}</p>
                  </div>
                  <p className="mt-3 text-xs text-slate-500 line-clamp-2">{c.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold text-slate-900">${c.baseRatePerDay}</span>
                    <span className="text-xs text-slate-500"> / day</span>
                  </div>
                  <Link
                    to={`/containers/${c._id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                  >
                    View & Book <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
