import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Ship, MapPin, Clock, CheckCircle2, Info } from 'lucide-react';
import { api } from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export function TrackShipmentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = searchParams.get('code') || '';
  const [trackingInput, setTrackingInput] = useState(initialCode);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { socket } = useSocket();

  const fetchTracking = async (code) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/shipments/track/${clean}`);
      setResult(res.data.data);
    } catch (err) {
      setResult(null);
      setError(err.response?.data?.message || 'Shipment not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      fetchTracking(initialCode);
    }
  }, [initialCode]);

  useEffect(() => {
    const tn = result?.shipment?.trackingNumber;
    if (!socket || !tn) return;

    socket.emit('track:subscribe', tn);
    const handler = (payload) => {
      if (payload.shipment?.trackingNumber === tn) {
        setResult((prev) => ({
          shipment: payload.shipment,
          history: [...(prev?.history || []), payload.latestUpdate],
        }));
      }
    };
    socket.on('shipment:updated', handler);

    return () => {
      socket.emit('track:unsubscribe', tn);
      socket.off('shipment:updated', handler);
    };
  }, [socket, result?.shipment?.trackingNumber]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trackingInput.trim()) return;
    setSearchParams({ code: trackingInput.trim().toUpperCase() });
    fetchTracking(trackingInput);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Track Your Shipment</h1>
          <p className="mt-2 text-slate-600 text-sm">
            Enter your CargoFlow tracking number (e.g. TRK-...) for live milestone updates.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-3 max-w-xl mx-auto mb-10">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={trackingInput}
              onChange={(e) => setTrackingInput(e.target.value)}
              placeholder="Enter Tracking Number..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm uppercase"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
          >
            Track
          </button>
        </form>

        {loading && <LoadingSpinner label="Searching shipment..." />}

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-xl text-sm text-center">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase">Tracking Number</p>
                  <h2 className="text-xl font-bold text-slate-900">{result.shipment.trackingNumber}</h2>
                </div>
                <StatusBadge status={result.shipment.currentStatus} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Shipment ID</p>
                  <p className="font-semibold text-slate-900">{result.shipment.shipmentId}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Container</p>
                  <p className="font-semibold text-slate-900">
                    {result.shipment.container?.containerNumber || '-'} ({result.shipment.container?.containerSize || ''})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Estimated Delivery</p>
                  <p className="font-semibold text-slate-900">
                    {new Date(result.shipment.estimatedArrivalDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Origin</p>
                  <p className="font-medium text-slate-800">{result.shipment.origin}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Destination</p>
                  <p className="font-medium text-slate-800">{result.shipment.destination}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Assigned Vessel</p>
                  <p className="font-medium text-slate-800">{result.shipment.assignedVessel || 'Pending Assignment'}</p>
                </div>
              </div>

              <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2 text-xs text-slate-600">
                <Info className="w-4 h-4 text-sky-600 shrink-0" />
                <span>
                  Tracking Source:{' '}
                  <strong>
                    {result.shipment.trackingSource === 'EXTERNAL_GPS_PROVIDER'
                      ? 'External Vessel GPS Provider'
                      : 'Admin-Reported Port & Operations Updates'}
                  </strong>
                </span>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Ship className="w-5 h-5 text-sky-600" /> Shipment Timeline
              </h3>
              <div className="space-y-6 border-l-2 border-sky-200 ml-3 pl-6">
                {result.history.map((item, idx) => (
                  <div key={item._id || idx} className="relative">
                    <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-sky-600 border-2 border-white shadow" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 text-sm">{item.status}</span>
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-sky-700 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {item.location}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
