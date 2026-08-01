import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Calendar } from 'lucide-react';

const Navbar = ({ title }) => {
  const { user } = useAuth();
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="h-16 bg-[#FFFFFF] border-b border-[#E2E8F0] sticky top-0 z-10 px-6 flex items-center justify-end shadow-xs">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 pl-3">
          <div className="w-9 h-9 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center font-bold text-sm shadow">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
