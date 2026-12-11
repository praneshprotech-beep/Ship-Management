import { Link } from 'react-router-dom';
import { Anchor, Mail, Phone, MapPin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 font-bold text-lg text-white mb-3">
            <Anchor className="w-5 h-5 text-sky-500" />
            <span>Cargo<span className="text-orange-400">Flow</span></span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Global container logistics, real-time shipment tracking, and end-to-end freight management across major international ports.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/containers" className="hover:text-white">Available Containers</Link></li>
            <li><Link to="/track" className="hover:text-white">Track Shipment</Link></li>
            <li><Link to="/services" className="hover:text-white">Our Services</Link></li>
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Portals</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/login" className="hover:text-white">Customer Login</Link></li>
            <li><Link to="/register" className="hover:text-white">Create Account</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact Support</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">Headquarters</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-sky-500" /> 100 Maritime Way, Port Newark, NJ</li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-sky-500" /> +1 (800) 555-0199</li>
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-sky-500" /> support@cargoflow.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} CargoFlow International Logistics. All rights reserved.
      </div>
    </footer>
  );
}
