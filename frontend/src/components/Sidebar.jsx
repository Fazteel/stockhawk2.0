import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Warehouse,
  Users,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  History,
  FileBarChart,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user, logout, isAdmin } = useAuth();

  const navItems = [
    {
      title: 'DASHBOARD',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'MASTER DATA',
      items: [
        { path: '/master-barang', label: 'Master Barang', icon: Package, adminOnly: true },
        { path: '/master-gudang', label: 'Master Gudang', icon: Warehouse, adminOnly: true },
        { path: '/master-pelanggan', label: 'Master Pelanggan', icon: Users, adminOnly: true },
      ],
    },
    {
      title: 'TRANSAKSI',
      items: [
        { path: '/transaksi/masuk', label: 'Barang Masuk', icon: ArrowDownLeft },
        { path: '/transaksi/penjualan', label: 'Penjualan', icon: ArrowUpRight },
        { path: '/transaksi/transfer', label: 'Transfer Gudang', icon: ArrowRightLeft },
        { path: '/transaksi/riwayat', label: 'Riwayat Transaksi', icon: History },
      ],
    },
    {
      title: 'LAPORAN',
      items: [
        { path: '/laporan', label: 'Laporan & Export', icon: FileBarChart },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-[#1E3A8A] text-white min-h-screen flex flex-col justify-between select-none shadow-xl z-20">
      <div>
        <div className="p-5 border-b border-white/15 flex items-center gap-3">

          <div>
            <h1 className="font-extrabold text-lg text-white tracking-tight">Stock<span className="text-blue-300">Hawk</span></h1>
            <p className="text-[11px] text-blue-200/80">Inventory & Warehouse</p>
          </div>
        </div>

        <nav className="my-4 px-3 space-y-6">
          {navItems.map((section, idx) => (
            <div key={idx}>
              <h2 className="px-3 text-[11px] font-bold text-blue-200/70 tracking-wider mb-2">
                {section.title}
              </h2>
              <div className="space-y-1">
                {section.items.map((item) => {
                  if (item.adminOnly && !isAdmin) return null;
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                          ? 'bg-[#1D4ED8] text-white font-bold shadow-md'
                          : 'text-blue-100/80 hover:text-white hover:bg-white/10'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-white/15">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-200 bg-rose-500/20 border border-rose-400/30 hover:bg-rose-500/30 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
