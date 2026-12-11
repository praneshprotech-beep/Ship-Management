import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Anchor, Globe2, Award } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-16">
        <h1 className="text-3xl font-bold text-slate-900">About CargoFlow</h1>
        <p className="mt-4 text-slate-600 leading-relaxed">
          CargoFlow is an international shipping container management platform engineered to bring clarity, speed, and accountability to global maritime freight.
        </p>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <Anchor className="w-7 h-7 text-sky-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Maritime Heritage</h3>
            <p className="mt-2 text-sm text-slate-600">Decades of combined port operations and container fleet logistics expertise.</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <Globe2 className="w-7 h-7 text-sky-600 mb-3" />
            <h3 className="font-semibold text-slate-900">Global Network</h3>
            <p className="mt-2 text-sm text-slate-600">Connecting major ports across North America, Europe, Asia, and the Middle East.</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <Award className="w-7 h-7 text-sky-600 mb-3" />
            <h3 className="font-semibold text-slate-900">ISO Certified</h3>
            <p className="mt-2 text-sm text-slate-600">Strict container inspection standards and transparent milestone reporting.</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
