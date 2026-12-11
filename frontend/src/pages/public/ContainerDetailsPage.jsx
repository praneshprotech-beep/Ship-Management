import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, MapPin, Box, ShieldCheck, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const bookingSchema = z.object({
  pickupLocation: z.string().min(2, 'Pickup location is required'),
  destination: z.string().min(2, 'Destination is required'),
  pickupDate: z.string().min(1, 'Pickup date is required'),
  expectedDeliveryDate: z.string().min(1, 'Expected delivery date is required'),
  goodsDescription: z.string().min(3, 'Goods description is required'),
  goodsWeight: z.coerce.number().positive('Weight must be positive'),
  additionalInstructions: z.string().optional(),
});

export function ContainerDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [container, setContainer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(bookingSchema) });

  useEffect(() => {
    api
      .get(`/containers/${id}`)
      .then((res) => setContainer(res.data.data))
      .catch(() => setError('Container not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const onSubmit = async (data) => {
    setError('');
    setSubmitting(true);
    try {
      await api.post('/bookings', { ...data, containerId: container._id });
      navigate('/customer/bookings');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-10 w-full">
        <Link to="/containers" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900 mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to Containers
        </Link>

        {loading ? (
          <LoadingSpinner />
        ) : !container ? (
          <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-600">
            {error || 'Container not found.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 h-fit space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-semibold text-sky-600 uppercase">{container.containerType}</span>
                  <h1 className="text-2xl font-bold text-slate-900">{container.containerNumber}</h1>
                </div>
                <StatusBadge status={container.status} />
              </div>

              <div className="space-y-2.5 text-sm text-slate-600 pt-2 border-t border-slate-100">
                <p className="flex items-center gap-2"><Box className="w-4 h-4 text-slate-400" /> Size: {container.containerSize}</p>
                <p className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-slate-400" /> Capacity: {container.capacity}</p>
                <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> Location: {container.currentLocation}</p>
              </div>

              <p className="text-sm text-slate-600 pt-2">{container.description}</p>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500 uppercase">Base Rate</p>
                <p className="text-2xl font-bold text-slate-900">${container.baseRatePerDay} <span className="text-sm font-normal text-slate-500">/ day</span></p>
              </div>
            </div>

            <div className="lg:col-span-3 bg-white p-6 rounded-xl border border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Book This Container</h2>

              {container.status !== 'Available' ? (
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
                  This container is currently <strong>{container.status}</strong> and cannot be booked.
                </div>
              ) : !user ? (
                <div className="p-6 rounded-lg bg-slate-50 border border-slate-200 text-center">
                  <p className="text-sm text-slate-700 mb-4">Please log in as a customer to book this container.</p>
                  <Link to="/login" className="inline-block px-5 py-2.5 rounded-lg bg-sky-600 text-white text-sm font-semibold">
                    Login to Book
                  </Link>
                </div>
              ) : user.role === 'ADMIN' ? (
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-600">
                  Admin accounts manage bookings from the Admin Dashboard.
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Pickup Location</label>
                      <input {...register('pickupLocation')} defaultValue={container.currentLocation} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                      {errors.pickupLocation && <p className="text-xs text-rose-600 mt-1">{errors.pickupLocation.message}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Destination Port</label>
                      <input {...register('destination')} placeholder="e.g. Port of New York" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                      {errors.destination && <p className="text-xs text-rose-600 mt-1">{errors.destination.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Pickup Date</label>
                      <input type="date" {...register('pickupDate')} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                      {errors.pickupDate && <p className="text-xs text-rose-600 mt-1">{errors.pickupDate.message}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Expected Delivery Date</label>
                      <input type="date" {...register('expectedDeliveryDate')} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                      {errors.expectedDeliveryDate && <p className="text-xs text-rose-600 mt-1">{errors.expectedDeliveryDate.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Goods Description</label>
                      <input {...register('goodsDescription')} placeholder="e.g. Industrial Machinery" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                      {errors.goodsDescription && <p className="text-xs text-rose-600 mt-1">{errors.goodsDescription.message}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Goods Weight (kg)</label>
                      <input type="number" step="0.1" {...register('goodsWeight')} placeholder="12000" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                      {errors.goodsWeight && <p className="text-xs text-rose-600 mt-1">{errors.goodsWeight.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Additional Instructions</label>
                    <textarea rows={2} {...register('additionalInstructions')} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold text-sm transition-colors"
                  >
                    {submitting ? 'Submitting Booking...' : 'Submit Booking Request'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
