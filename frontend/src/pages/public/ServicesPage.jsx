import { Link } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Ship, ThermometerSnowflake, FileCheck2, ArrowRight } from 'lucide-react';

export function ServicesPage() {
  const services = [
    {
      icon: Ship,
      title: 'Full Container Load (FCL)',
      desc: 'Dedicated 20ft, 40ft, and 40ft High Cube containers for secure port-to-port ocean transport.',
    },
    {
      icon: ThermometerSnowflake,
      title: 'Cold Chain & Reefer Logistics',
      desc: 'Temperature-monitored refrigerated containers for pharmaceuticals, food, and perishables.',
    },
    {
      icon: FileCheck2,
      title: 'Digital Booking & Invoicing',
      desc: 'Instant price estimation, online payment verification, and downloadable PDF invoices.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-6xl mx-auto px-4 py-16">
        <h1 className="text-3xl font-bold text-slate-900">Our Services</h1>
        <p className="mt-3 text-slate-600 max-w-2xl">
          Comprehensive container leasing, freight booking, and shipment tracking tailored for modern supply chains.
        </p>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="bg-white p-7 rounded-xl border border-slate-200 shadow-xs">
                <Icon className="w-8 h-8 text-sky-600 mb-4" />
                <h3 className="text-lg font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-10">
          <Link
            to="/containers"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
          >
            Browse Available Containers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
