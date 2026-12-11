import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export function CustomerProfile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    companyName: user?.companyName || '',
    address: user?.address || '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState('');

  const handleProfile = async (e) => {
    e.preventDefault();
    await api.patch('/auth/profile', form);
    await refreshUser();
    setMsg('Profile updated successfully.');
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/auth/change-password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setMsg('Password changed successfully.');
    } catch (err) {
      setMsg(err.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Profile Information</h2>
        {msg && <p className="mb-4 text-sm text-sky-700 bg-sky-50 p-3 rounded-lg">{msg}</p>}
        <form onSubmit={handleProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
            <input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-sky-600 text-white text-sm font-semibold">
            Save Profile
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 h-fit">
        <h2 className="text-lg font-bold text-slate-900 mb-4">Change Password</h2>
        <form onSubmit={handlePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
            <input type="password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
            <input type="password" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm" required />
          </div>
          <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
