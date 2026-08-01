import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Package,
  Lock,
  User,
  ShieldAlert,
  LogIn,
  Sparkles,
  Boxes,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Warehouse,
} from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Username tidak boleh kosong!');
      return;
    }
    if (!password.trim()) {
      setError('Password tidak boleh kosong!');
      return;
    }

    setLoading(true);
    try {
      await login(username.trim(), password.trim());
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal. Username atau password salah.');
    } finally {
      setLoading(false);
    }
  };

  const fillQuickAcc = (u, p) => {
    setUsername(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen w-full bg-[#FFFFFF]">
      <div className="w-full md:w-1/2 min-h-screen p-8 md:p-16 flex flex-col justify-between bg-[#FFFFFF]">
        <div className="w-full max-w-md mx-auto my-auto py-6">

          <h1 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] mb-2 tracking-tight">
            Welcome back!
          </h1>
          <p className="text-xs md:text-sm text-[#64748B] mb-8">
            Enter your credentials to access your internal company inventory dashboard.
          </p>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-3 animate-fadeIn">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Username</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username Anda..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda..."
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#1E3A8A] focus:bg-[#FFFFFF] focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-[#0F172A] font-medium">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-[#E2E8F0] text-[#1E3A8A] focus:ring-[#1E3A8A]"
                />
                <span>Remember me</span>
              </label>
              <a
                href="#forgot"
                onClick={(e) => { e.preventDefault(); alert('Silakan hubungi Administrator untuk reset password.'); }}
                className="text-[#1D4ED8] hover:underline font-semibold"
              >
                Forgot Password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-bold text-white text-xs bg-[#1E3A8A] hover:bg-[#1D4ED8] shadow-md shadow-[#1E3A8A]/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-4"
            >
              {loading ? (
                <span>Logging in...</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </>
              )}
            </button>
          </form>

        </div>

        <div className="text-center text-[11px] text-[#64748B] pt-4">
          &copy; {new Date().getFullYear()} StockHawk Internal Systems. All rights reserved.
        </div>
      </div>

      <div className="w-full md:w-1/2 min-h-screen bg-gradient-to-br from-[#1E3A8A] via-[#1E3A8A] to-[#1D4ED8] p-8 md:p-16 text-white flex flex-col justify-between relative overflow-hidden">

        <div className="relative z-10 max-w-lg my-auto space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl md:text-5xl font-black leading-tight tracking-tight">
              Control Your Stock, Warehouse & Transactions Effortlessly.
            </h2>
            <p className="text-xs md:text-sm text-blue-100/80 leading-relaxed">
              StockHawk empowers your business with real-time multi-stage transaction processing, multi-warehouse stock transfers, and complete audit trail logging.
            </p>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-blue-200/60 pt-4 flex items-center justify-between">
          <span>v2.0 Enterprise Release</span>
          <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> System Operational</span>
        </div>
      </div>
    </div>
  );
};

export default Login;
