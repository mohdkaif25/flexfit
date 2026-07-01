import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Dumbbell,
  Apple,
  TrendingUp,
  Calendar,
  BarChart2,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  User,
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Workouts', path: '/workouts', icon: Dumbbell },
    { name: 'Diet Planner', path: '/diet', icon: Apple },
    { name: 'Progress', path: '/progress', icon: TrendingUp },
    { name: 'Schedule', path: '/schedule', icon: Calendar },
    { name: 'Reports', path: '/reports', icon: BarChart2 },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-b border-white/[0.06] rounded-none py-3 px-4 md:px-8 mb-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-cyan-400 to-violet-600 p-2 rounded-xl text-black">
            <Dumbbell size={22} className="stroke-[2.5]" />
          </div>
          <span className="text-2xl font-outfit font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
            FLEXIFIT
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(item.path)
                    ? 'bg-white/10 text-white font-semibold shadow-inner shadow-white/5'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                }`}
              >
                <Icon size={16} />
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* User Info & Logout */}
        <div className="hidden lg:flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/5 border border-white/5 pl-3 pr-4 py-1.5 rounded-full text-xs text-gray-300">
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center text-black font-semibold">
              {user.username[0].toUpperCase()}
            </div>
            <span className="font-medium">{user.username}</span>
          </div>
          <button
            onClick={logout}
            className="flex items-center justify-center p-2 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
            title="Log Out"
          >
            <LogOut size={18} />
          </button>
        </div>

        {/* Mobile menu toggle */}
        <div className="lg:hidden flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/5 px-2.5 py-1 rounded-full text-xs text-gray-300">
            <div className="w-5 h-5 rounded-full bg-cyan-500 flex items-center justify-center text-black font-bold">
              {user.username[0].toUpperCase()}
            </div>
          </div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl bg-white/5 text-gray-300 hover:text-white"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="lg:hidden w-full mt-4 border-t border-white/5 pt-4 flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive(item.path)
                    ? 'bg-white/10 text-white font-semibold'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
          <button
            onClick={() => {
              setIsOpen(false);
              logout();
            }}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all mt-2"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
