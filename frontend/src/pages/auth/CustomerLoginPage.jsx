import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Anchor, AlertCircle, CheckCircle2, Eye, EyeOff, Ship } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export function CustomerLoginPage() {
  const { customerLogin } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: true },
  });

  const onSubmit = async (data) => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await customerLogin(data);
      setSuccess('Login successful! Redirecting to your dashboard...');
      setTimeout(() => navigate('/customer/dashboard'), 400);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotMsg('');
    try {
      const res = await api.post('/auth/forgot-password', { email: forgotEmail });
      setForgotMsg(res.data.message);
    } catch (err) {
      setForgotMsg(err.response?.data?.message || 'Could not process request');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Visual Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage: import.meta.env.VITE_SHIPPING_HERO_IMAGE_URL
              ? `url("${import.meta.env.VITE_SHIPPING_HERO_IMAGE_URL}")`
              : undefined,
          }}
        />
        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2.5 font-bold text-xl">
            <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center">
              <Anchor className="w-5 h-5 text-white" />
            </div>
            <span>Cargo<span className="text-orange-400">Flow</span></span>
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-semibold uppercase">
            <Ship className="w-3.5 h-3.5" /> Customer Portal
          </span>
          <h2 className="text-3xl font-bold leading-tight">
            Ship Globally with Real-Time Container Visibility.
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Book ISO containers, manage customs milestones, pay invoices securely, and track every shipment from port to port.
          </p>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} CargoFlow International Logistics
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <div className="mb-6">
            <Link to="/" className="lg:hidden inline-flex items-center gap-2 font-bold text-lg text-slate-900 mb-4">
              <Anchor className="w-5 h-5 text-sky-600" />
              <span>Cargo<span className="text-orange-500">Flow</span></span>
            </Link>
            <h1 className="text-2xl font-bold text-slate-900">Customer Sign In</h1>
            <p className="text-sm text-slate-500 mt-1">Access your bookings, shipments, and invoices</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" /> {success}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                {...register('email')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="you@company.com"
              />
              {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                <input type="checkbox" {...register('rememberMe')} className="rounded border-slate-300 text-sky-600" />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-sky-600 font-semibold hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-semibold text-sm transition-colors"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2">
            <p className="text-sm text-slate-600">
              New to CargoFlow?{' '}
              <Link to="/customer/register" className="text-sky-600 font-semibold hover:underline">
                Create New Account
              </Link>
            </p>
            <p className="text-xs text-slate-400">
              Are you an administrator?{' '}
              <Link to="/admin/login" className="text-slate-600 font-medium hover:underline">
                Admin Portal
              </Link>
            </p>
          </div>
        </div>
      </div>

      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Reset Password</h3>
            <p className="text-xs text-slate-500">Enter your registered email to receive password reset instructions.</p>
            {forgotMsg && <p className="text-xs text-sky-700 bg-sky-50 p-2.5 rounded-lg">{forgotMsg}</p>}
            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setForgotOpen(false)} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs">
                  Close
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold">
                  Send Reset Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
