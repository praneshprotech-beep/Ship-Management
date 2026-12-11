import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Anchor,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck,
  Lock,
  Ship,
  Search,
  Container,
  Globe,
  BarChart3,
  FileText,
  Users,
  ArrowRight,
  ArrowLeft,
  Menu,
  X,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const customerLoginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const adminLoginSchema = z.object({
  email: z.string().email('Valid admin email is required'),
  password: z.string().min(6, 'Password is required'),
});

export function PortalEntryPage() {
  const { customerLogin, adminLogin } = useAuth();
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  // 'select' | 'customer' | 'admin'
  const [activePortal, setActivePortal] = useState('select');

  const [showCustPass, setShowCustPass] = useState(false);
  const [custError, setCustError] = useState('');
  const [custSuccess, setCustSuccess] = useState('');
  const [custLoading, setCustLoading] = useState(false);

  const [showAdminPass, setShowAdminPass] = useState(false);
  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const custForm = useForm({ resolver: zodResolver(customerLoginSchema) });
  const adminForm = useForm({ resolver: zodResolver(adminLoginSchema) });

  const onCustomerLogin = async (data) => {
    setCustError('');
    setCustSuccess('');
    setCustLoading(true);
    try {
      await customerLogin(data);
      setCustSuccess('Authentication successful! Redirecting to Customer Dashboard...');
      setTimeout(() => navigate('/customer/dashboard'), 400);
    } catch (err) {
      setCustError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setCustLoading(false);
    }
  };

  const onAdminLogin = async (data) => {
    setAdminError('');
    setAdminLoading(true);
    try {
      await adminLogin(data);
      navigate('/admin/dashboard');
    } catch (err) {
      setAdminError(err.response?.data?.message || 'Admin authentication failed');
    } finally {
      setAdminLoading(false);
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

  const services = [
    { icon: Container, title: 'Container Booking', desc: 'Reserve ISO-certified 20ft, 40ft, and Reefer containers with atomic availability.' },
    { icon: Search, title: 'Shipment Tracking', desc: 'Monitor port-to-port milestones and real-time status updates.' },
    { icon: Ship, title: 'Container Management', desc: 'Full fleet lifecycle control across global maritime hubs.' },
    { icon: Users, title: 'Customer Management', desc: 'Verified shipper accounts with isolated booking and shipment history.' },
    { icon: FileText, title: 'Invoice Management', desc: 'Automated billing breakdown and downloadable PDF invoices.' },
    { icon: BarChart3, title: 'Logistics Analytics', desc: 'Dynamic revenue, booking, and fleet utilization insights.' },
  ];

  return (
    <div className="min-h-screen bg-[#07111F] text-[#F4F7FA] scroll-smooth">
      {/* Glassmorphic Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#07111F]/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="#top" className="flex items-center gap-2.5 font-bold text-lg tracking-tight">
            <div className="w-9 h-9 rounded-lg bg-[#00C2E8]/15 border border-[#00C2E8]/40 flex items-center justify-center">
              <Anchor className="w-5 h-5 text-[#00C2E8]" />
            </div>
            <span>
              Cargo<span className="text-[#FF7900]">Flow</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#94A3B8]">
            <a href="#top" className="hover:text-white transition-colors">Home</a>
            <a href="#about" className="hover:text-white transition-colors">About CargoFlow</a>
            <a href="#services" className="hover:text-white transition-colors">Services</a>
            <Link to="/track" className="hover:text-white transition-colors">Track Shipment</Link>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <a
              href="#portal-select"
              className="px-4 py-2 rounded-lg bg-[#FF7900] hover:bg-[#e56d00] text-white text-sm font-semibold transition-colors"
            >
              Get Started
            </a>
          </div>

          <button
            onClick={() => setMobileMenu(!mobileMenu)}
            className="md:hidden p-2 rounded-lg text-[#94A3B8] hover:text-white"
            aria-label="Toggle Menu"
          >
            {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden bg-[#101C2C] border-t border-white/10 px-4 py-4 space-y-2 text-sm">
            <a href="#top" onClick={() => setMobileMenu(false)} className="block py-2 text-[#94A3B8] hover:text-white">Home</a>
            <a href="#about" onClick={() => setMobileMenu(false)} className="block py-2 text-[#94A3B8] hover:text-white">About CargoFlow</a>
            <a href="#services" onClick={() => setMobileMenu(false)} className="block py-2 text-[#94A3B8] hover:text-white">Services</a>
            <Link to="/track" onClick={() => setMobileMenu(false)} className="block py-2 text-[#94A3B8] hover:text-white">Track Shipment</Link>
            <a href="#portal-select" onClick={() => setMobileMenu(false)} className="block py-2 text-center rounded-lg bg-[#FF7900] text-white font-semibold">
              Get Started
            </a>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="relative min-h-[82vh] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{
            backgroundImage: import.meta.env.VITE_SHIPPING_HERO_IMAGE_URL
              ? `url("${import.meta.env.VITE_SHIPPING_HERO_IMAGE_URL}")`
              : undefined,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07111F] via-[#07111F]/85 to-[#07111F]/55" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00C2E8]/10 border border-[#00C2E8]/30 text-[#00C2E8] text-xs font-semibold uppercase tracking-widest">
              <Globe className="w-3.5 h-3.5" /> International Maritime SaaS
            </span>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] text-[#F4F7FA]">
              GLOBAL SHIPPING.
              <br />
              <span className="text-[#00C2E8]">WITHOUT LIMITS.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#94A3B8] leading-relaxed max-w-xl">
              Smarter container management. Seamless international logistics. Complete visibility across every shipment.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-all"
              >
                Explore CargoFlow
              </a>
              <a
                href="#portal-select"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#FF7900] hover:bg-[#e56d00] text-white font-semibold text-sm transition-all shadow-lg shadow-[#FF7900]/20"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Role Selection OR Dedicated Login Interface */}
      <section id="portal-select" className="py-20 bg-[#07111F] border-t border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {activePortal === 'select' && (
            <div>
              <div className="text-center max-w-2xl mx-auto mb-12">
                <h2 className="text-3xl font-bold text-[#F4F7FA]">Select Your Portal</h2>
                <p className="mt-2 text-sm text-[#94A3B8]">
                  Choose your workspace to access CargoFlow operations.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Card 1: Customer Portal */}
                <div className="group bg-[#101C2C]/80 backdrop-blur-md border border-[#00C2E8]/30 hover:border-[#00C2E8] rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 shadow-xl">
                  <div className="w-12 h-12 rounded-xl bg-[#00C2E8]/15 border border-[#00C2E8]/30 flex items-center justify-center mb-5">
                    <Ship className="w-6 h-6 text-[#00C2E8]" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Customer Portal</h3>
                  <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                    Book shipping containers, manage your shipments, track deliveries, and access invoices from one place.
                  </p>
                  <button
                    onClick={() => {
                      setActivePortal('customer');
                      setCustError('');
                      setCustSuccess('');
                    }}
                    className="mt-6 w-full py-3 rounded-lg bg-[#00C2E8] hover:bg-[#00add0] text-[#07111F] font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    Continue as Customer <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Card 2: Admin Portal */}
                <div className="group bg-[#101C2C]/80 backdrop-blur-md border border-[#FF7900]/30 hover:border-[#FF7900] rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 shadow-xl">
                  <div className="w-12 h-12 rounded-xl bg-[#FF7900]/15 border border-[#FF7900]/30 flex items-center justify-center mb-5">
                    <ShieldCheck className="w-6 h-6 text-[#FF7900]" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Admin Portal</h3>
                  <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
                    Manage containers, customer booking requests, shipment operations, and business analytics.
                  </p>
                  <button
                    onClick={() => {
                      setActivePortal('admin');
                      setAdminError('');
                    }}
                    className="mt-6 w-full py-3 rounded-lg bg-[#FF7900] hover:bg-[#e56d00] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    Continue as Admin <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Dedicated Customer Login Interface */}
          {activePortal === 'customer' && (
            <div className="max-w-md mx-auto bg-[#101C2C] border border-[#00C2E8]/40 rounded-2xl p-8 shadow-2xl">
              <button
                type="button"
                onClick={() => setActivePortal('select')}
                className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-white mb-6"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Portal Selection
              </button>

              <div className="mb-6">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#00C2E8]">Customer Portal</span>
                <h2 className="mt-1 text-2xl font-bold text-white">Welcome Back, Shipper</h2>
                <p className="text-xs text-[#94A3B8] mt-1">Sign in to manage your containers and shipments</p>
              </div>

              {custError && (
                <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {custError}
                </div>
              )}
              {custSuccess && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" /> {custSuccess}
                </div>
              )}

              <form onSubmit={custForm.handleSubmit(onCustomerLogin)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Email Address</label>
                  <input
                    type="email"
                    {...custForm.register('email')}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#07111F] border border-white/15 text-white text-sm focus:outline-none focus:border-[#00C2E8]"
                    placeholder="you@company.com"
                  />
                  {custForm.formState.errors.email && (
                    <p className="text-xs text-rose-400 mt-1">{custForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showCustPass ? 'text' : 'password'}
                      {...custForm.register('password')}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-[#07111F] border border-white/15 text-white text-sm focus:outline-none focus:border-[#00C2E8]"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCustPass(!showCustPass)}
                      className="absolute right-3 top-2.5 text-[#94A3B8] hover:text-white"
                    >
                      {showCustPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {custForm.formState.errors.password && (
                    <p className="text-xs text-rose-400 mt-1">{custForm.formState.errors.password.message}</p>
                  )}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setForgotOpen(true)}
                    className="text-xs text-[#00C2E8] hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={custLoading}
                  className="w-full py-2.5 rounded-lg bg-[#00C2E8] hover:bg-[#00add0] disabled:opacity-50 text-[#07111F] font-bold text-sm transition-colors"
                >
                  {custLoading ? 'Signing in...' : 'Login as Customer'}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-[#94A3B8]">
                Don&apos;t have an account?{' '}
                <Link to="/customer/register" className="text-[#00C2E8] font-semibold hover:underline">
                  Create Account / Register
                </Link>
              </p>
            </div>
          )}

          {/* Dedicated Admin Login Interface */}
          {activePortal === 'admin' && (
            <div className="max-w-md mx-auto bg-[#101C2C] border border-[#FF7900]/40 rounded-2xl p-8 shadow-2xl">
              <button
                type="button"
                onClick={() => setActivePortal('select')}
                className="inline-flex items-center gap-1.5 text-xs text-[#94A3B8] hover:text-white mb-6"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Portal Selection
              </button>

              <div className="mb-6">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#FF7900]">
                  <Lock className="w-3.5 h-3.5" /> Restricted Administration
                </span>
                <h2 className="mt-1 text-2xl font-bold text-white">Admin Portal</h2>
                <p className="text-xs text-[#94A3B8] mt-1">Authorized fleet & operations personnel only</p>
              </div>

              {adminError && (
                <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {adminError}
                </div>
              )}

              <form onSubmit={adminForm.handleSubmit(onAdminLogin)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Admin Email</label>
                  <input
                    type="email"
                    {...adminForm.register('email')}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#07111F] border border-white/15 text-white text-sm focus:outline-none focus:border-[#FF7900]"
                    placeholder="admin@company.com"
                  />
                  {adminForm.formState.errors.email && (
                    <p className="text-xs text-rose-400 mt-1">{adminForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] mb-1">Admin Password</label>
                  <div className="relative">
                    <input
                      type={showAdminPass ? 'text' : 'password'}
                      {...adminForm.register('password')}
                      className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-[#07111F] border border-white/15 text-white text-sm focus:outline-none focus:border-[#FF7900]"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPass(!showAdminPass)}
                      className="absolute right-3 top-2.5 text-[#94A3B8] hover:text-white"
                    >
                      {showAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {adminForm.formState.errors.password && (
                    <p className="text-xs text-rose-400 mt-1">{adminForm.formState.errors.password.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={adminLoading}
                  className="w-full py-2.5 rounded-lg bg-[#FF7900] hover:bg-[#e56d00] disabled:opacity-50 text-white font-bold text-sm transition-colors"
                >
                  {adminLoading ? 'Verifying...' : 'Admin Login'}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* About CargoFlow */}
      <section id="about" className="py-20 bg-[#101C2C] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#00C2E8]">About CargoFlow</span>
            <h2 className="mt-2 text-3xl font-bold text-white">Redefining the Future of Global Logistics</h2>
            <p className="mt-4 text-sm text-[#94A3B8] leading-relaxed">
              CargoFlow unifies container inventory, customer booking requests, customs milestones, and automated invoicing into a single high-precision platform built for international freight operators and shippers.
            </p>
          </div>
          <div className="rounded-2xl overflow-hidden border border-white/10 shadow-xl">
            {import.meta.env.VITE_PORTAL_FEATURE_IMAGE_URL ? (
              <img
                src={import.meta.env.VITE_PORTAL_FEATURE_IMAGE_URL}
                alt="International Cargo Port"
                className="w-full h-64 object-cover"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-64 bg-gradient-to-br from-cyan-900 via-slate-800 to-orange-900" />
            )}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-20 bg-[#07111F] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#FF7900]">Our Services</span>
            <h2 className="mt-2 text-3xl font-bold text-white">Enterprise Logistics Capabilities</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  className="bg-[#101C2C] border border-white/10 hover:border-[#00C2E8]/50 rounded-xl p-6 transition-all hover:-translate-y-0.5"
                >
                  <Icon className="w-7 h-7 text-[#00C2E8] mb-3" />
                  <h3 className="font-semibold text-white">{s.title}</h3>
                  <p className="mt-2 text-xs text-[#94A3B8] leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose CargoFlow & Stats */}
      <section className="py-16 bg-[#101C2C] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <p className="text-3xl font-bold text-[#00C2E8]">24/7</p>
            <p className="text-xs text-[#94A3B8] mt-1 uppercase tracking-wider">Shipment Visibility</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-[#FF7900]">6+</p>
            <p className="text-xs text-[#94A3B8] mt-1 uppercase tracking-wider">ISO Container Types</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white">100%</p>
            <p className="text-xs text-[#94A3B8] mt-1 uppercase tracking-wider">Atomic Booking Safety</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-emerald-400">PDF</p>
            <p className="text-xs text-[#94A3B8] mt-1 uppercase tracking-wider">Instant Invoicing</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#07111F] border-t border-white/10 py-12 text-sm text-[#94A3B8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 font-bold text-lg text-white mb-3">
              <Anchor className="w-5 h-5 text-[#00C2E8]" />
              <span>Cargo<span className="text-[#FF7900]">Flow</span></span>
            </div>
            <p className="text-xs leading-relaxed">
              International shipping container management and real-time logistics platform.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/containers" className="hover:text-white">Browse Containers</Link></li>
              <li><Link to="/track" className="hover:text-white">Track Shipment</Link></li>
              <li><a href="#portal-select" className="hover:text-white">Customer & Admin Portals</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-xs uppercase tracking-wider">Contact</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#00C2E8]" /> 100 Maritime Way, Port Newark, NJ</li>
              <li className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-[#00C2E8]" /> +1 (800) 555-0199</li>
              <li className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-[#00C2E8]" /> support@cargoflow.com</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-white/10 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CargoFlow International Logistics. All rights reserved.
        </div>
      </footer>

      {forgotOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#101C2C] border border-white/15 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl text-white">
            <h3 className="text-lg font-bold">Reset Password</h3>
            <p className="text-xs text-[#94A3B8]">Enter your registered email to receive password reset instructions.</p>
            {forgotMsg && <p className="text-xs text-[#00C2E8] bg-[#00C2E8]/10 p-2.5 rounded-lg">{forgotMsg}</p>}
            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3 py-2 rounded-lg bg-[#07111F] border border-white/15 text-sm text-white"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setForgotOpen(false)} className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-[#94A3B8]">
                  Close
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#00C2E8] text-[#07111F] text-xs font-bold">
                  Send Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
