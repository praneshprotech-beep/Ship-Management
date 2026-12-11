import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Anchor, AlertCircle, Shield, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [portal, setPortal] = useState('CUSTOMER'); // 'CUSTOMER' | 'ADMIN'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const switchPortal = (nextPortal) => {
    setPortal(nextPortal);
    setError('');
    if (nextPortal === 'ADMIN') {
      setValue('email', 'admin@cargoflow.com');
      setValue('password', '');
    } else {
      setValue('email', '');
      setValue('password', '');
    }
  };

  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(data);
      if (portal === 'ADMIN' && user.role !== 'ADMIN') {
        setError('This account is not an Admin account. Please use Customer Login.');
        setLoading(false);
        return;
      }
      navigate(user.role === 'ADMIN' ? '/admin' : '/customer');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-xl text-slate-900">
            <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center text-white">
              <Anchor className="w-5 h-5" />
            </div>
            <span>Cargo<span className="text-orange-500">Flow</span></span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            {portal === 'ADMIN' ? 'Admin Operations Login' : 'Customer Login'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {portal === 'ADMIN'
              ? 'Manage containers, bookings, shipments, and reports'
              : 'Book containers, pay invoices, and track shipments'}
          </p>
        </div>

        {/* Role Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => switchPortal('CUSTOMER')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-colors ${
              portal === 'CUSTOMER'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" /> Customer
          </button>
          <button
            type="button"
            onClick={() => switchPortal('ADMIN')}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-colors ${
              portal === 'ADMIN'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="w-4 h-4" /> Admin
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              {...register('email')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              placeholder={portal === 'ADMIN' ? 'admin@cargoflow.com' : 'you@company.com'}
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              {...register('password')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
              placeholder="••••••••"
            />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 rounded-lg disabled:opacity-50 text-white font-semibold text-sm transition-colors ${
              portal === 'ADMIN' ? 'bg-slate-900 hover:bg-slate-800' : 'bg-sky-600 hover:bg-sky-700'
            }`}
          >
            {loading ? 'Signing in...' : portal === 'ADMIN' ? 'Sign In as Admin' : 'Sign In as Customer'}
          </button>
        </form>

        {portal === 'CUSTOMER' ? (
          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-sky-600 font-semibold hover:underline">
              Register as Customer
            </Link>
          </p>
        ) : (
          <p className="mt-6 text-center text-xs text-slate-500">
            Default Admin: <code className="bg-slate-100 px-1.5 py-0.5 rounded">admin@cargoflow.com</code> /{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded">Admin@123456</code>
          </p>
        )}
      </div>
    </div>
  );
}
