import React from 'react';

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'blue' }) => {
  const colorMap = {
    blue: {
      iconBg: 'bg-blue-50 text-[#1E3A8A] border-blue-100',
    },
    emerald: {
      iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
    purple: {
      iconBg: 'bg-purple-50 text-purple-700 border-purple-100',
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-700 border-amber-100',
    },
    rose: {
      iconBg: 'bg-rose-50 text-rose-700 border-rose-100',
    },
  };

  const currentTheme = colorMap[color] || colorMap.blue;

  return (
    <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs flex items-center justify-between transition-all hover:shadow-md">
      <div>
        <p className="text-xs font-bold text-[#64748B] uppercase tracking-wider">{title}</p>
        <h3 className="text-2xl font-extrabold text-[#0F172A] mt-1">{value}</h3>
        {subtitle && <p className="text-xs text-[#64748B] mt-1">{subtitle}</p>}
      </div>
      <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${currentTheme.iconBg}`}>
        {Icon && <Icon className="w-6 h-6" />}
      </div>
    </div>
  );
};

export default StatCard;
