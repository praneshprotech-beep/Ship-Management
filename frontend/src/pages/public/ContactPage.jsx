import { useState } from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

export function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-16 w-full">
        <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
        <p className="mt-2 text-slate-600">Have questions about container availability or custom routes? Reach out to our team.</p>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-7 rounded-xl border border-slate-200 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-sky-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">Global Headquarters</h3>
                <p className="text-sm text-slate-600">100 Maritime Way, Port Newark, NJ 07114</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-sky-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">24/7 Operations Desk</h3>
                <p className="text-sm text-slate-600">+1 (800) 555-0199</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-sky-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">Email</h3>
                <p className="text-sm text-slate-600">support@cargoflow.com</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-7 rounded-xl border border-slate-200">
            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
                <h3 className="font-semibold text-slate-900">Message Received</h3>
                <p className="text-sm text-slate-600 mt-1">Our logistics team will respond within 1 business day.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input required type="text" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input required type="email" className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                  <textarea required rows={4} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold"
                >
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
