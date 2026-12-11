import { Link } from 'react-router-dom';
import {
  Container,
  Globe,
  ShieldCheck,
  Clock,
  ArrowRight,
  Search,
  Ship,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';

export function HomePage() {
  const containerTypes = [
    { name: 'Standard 20ft & 40ft', desc: 'Dry cargo ISO containers for general freight and palletized goods.' },
    { name: 'High Cube', desc: 'Extra vertical clearance (9\'6") for high-volume, lightweight cargo.' },
    { name: 'Refrigerated (Reefer)', desc: 'Active temperature control from -30°C to +30°C for perishables.' },
    { name: 'Open Top & Flat Rack', desc: 'Specialized units for oversized machinery and heavy industrial cargo.' },
  ];

  const steps = [
    { step: '01', title: 'Select Container', desc: 'Browse real-time container availability by size, type, and port.' },
    { step: '02', title: 'Submit Booking', desc: 'Enter origin, destination, cargo weight, and schedule.' },
    { step: '03', title: 'Confirm & Pay', desc: 'Once approved, complete payment and receive an instant PDF invoice.' },
    { step: '04', title: 'Track Live', desc: 'Monitor every port milestone with your unique tracking number.' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage: import.meta.env.VITE_SHIPPING_HERO_IMAGE_URL
              ? `url("${import.meta.env.VITE_SHIPPING_HERO_IMAGE_URL}")`
              : undefined,
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-semibold uppercase tracking-wider mb-6">
              <Ship className="w-3.5 h-3.5" /> Global Maritime Logistics
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Precision Container Shipping Across Every Ocean.
            </h1>
            <p className="mt-5 text-lg text-slate-300 leading-relaxed">
              CargoFlow connects exporters, importers, and fleet operators on one unified platform. Book ISO containers, manage customs milestones, and track shipments in real time.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/containers"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors shadow-lg"
              >
                Book a Container <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/track"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition-colors"
              >
                <Search className="w-4 h-4" /> Track Shipment
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-slate-950 text-white py-10 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <p className="text-3xl font-bold text-orange-400">120+</p>
            <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Global Ports</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-sky-400">15,000+</p>
            <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">TEUs Managed</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-emerald-400">99.4%</p>
            <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">On-Time Delivery</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white">24/7</p>
            <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">Operations Support</p>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-slate-900">End-to-End Shipping Services</h2>
            <p className="mt-3 text-slate-600">
              Built for reliability from port pickup to final destination delivery.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-7 rounded-xl border border-slate-200 shadow-xs">
              <Globe className="w-8 h-8 text-sky-600 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900">International Ocean Freight</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Full Container Load (FCL) bookings across major trans-oceanic trade lanes with transparent pricing.
              </p>
            </div>
            <div className="bg-white p-7 rounded-xl border border-slate-200 shadow-xs">
              <ShieldCheck className="w-8 h-8 text-sky-600 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900">Verified Fleet & Compliance</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Every container is inspected, ISO-certified, and tracked through customs clearance and port gates.
              </p>
            </div>
            <div className="bg-white p-7 rounded-xl border border-slate-200 shadow-xs">
              <Clock className="w-8 h-8 text-sky-600 mb-4" />
              <h3 className="text-lg font-semibold text-slate-900">Real-Time Milestone Alerts</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Instant Socket.IO notifications and downloadable PDF invoices at every stage of your shipment.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Container Types */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-slate-900">Container Fleet</h2>
              <p className="mt-2 text-slate-600">Choose the right equipment for your cargo.</p>
            </div>
            <Link to="/containers" className="text-sm font-semibold text-sky-600 hover:text-sky-700 inline-flex items-center gap-1">
              View All Containers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {containerTypes.map((c) => (
              <div key={c.name} className="p-6 rounded-xl border border-slate-200 bg-slate-50 hover:border-sky-300 transition-colors">
                <Container className="w-7 h-7 text-slate-800 mb-3" />
                <h3 className="font-semibold text-slate-900">{c.name}</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">How CargoFlow Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((s) => (
              <div key={s.step} className="p-6 rounded-xl bg-slate-800/70 border border-slate-700">
                <span className="text-xs font-bold text-orange-400 tracking-widest">{s.step}</span>
                <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us & Testimonials */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Why Global Shippers Choose CargoFlow</h2>
            <ul className="mt-6 space-y-4">
              {[
                'Atomic container reservation prevents double-booking.',
                'Transparent pricing with instant automated PDF invoices.',
                'Dedicated customer & admin portals with role-based security.',
                'Live shipment timeline with port-by-port status history.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-slate-700 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex gap-1 text-orange-400 mb-3">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
            <p className="text-slate-700 italic leading-relaxed">
              "CargoFlow transformed how we book refrigerated containers from Singapore to Rotterdam. Our operations team gets instant tracking updates and invoices in one place."
            </p>
            <div className="mt-5">
              <p className="font-semibold text-slate-900 text-sm">Elena Rostova</p>
              <p className="text-xs text-slate-500">VP of Supply Chain, Nordics ColdChain</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
