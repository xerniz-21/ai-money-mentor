import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { motion } from 'framer-motion';
import { Home, Flame, Receipt, Activity, Target, Users, LogOut } from 'lucide-react';

const Layout = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', icon: Home, label: 'Dashboard' },
    { to: '/fire', icon: Flame, label: 'FIRE' },
    { to: '/tax', icon: Receipt, label: 'Tax' },
    { to: '/portfolio', icon: Activity, label: 'Portfolio' },
    { to: '/life-events', icon: Target, label: 'Life Events' },
    { to: '/couples', icon: Users, label: 'Couples' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-surface-950">
      {/* Sidebar */}
      <motion.aside 
        initial={{ x: -250 }}
        animate={{ x: 0 }}
        className="w-64 bg-surface-900 border-r border-white/5 flex flex-col justify-between fixed h-full z-10"
      >
        <div>
          <div className="p-6 flex items-center space-x-3 text-white">
            <div className="w-8 h-8 rounded shrink-0 bg-gradient-to-br from-primary-400 to-accent flex items-center justify-center font-bold text-surface-900">
              ₹
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight">Money Mentor</h1>
              <p className="text-xs text-white/50">AI-Powered</p>
            </div>
          </div>
          
          <nav className="mt-6 px-4 space-y-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => 
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 group ${
                    isActive 
                      ? 'bg-primary-500/10 text-primary-400 border-l-2 border-primary-500 shadow-[inset_4px_0_10px_rgba(245,197,24,0.1)]' 
                      : 'text-white/70 hover:text-white hover:bg-surface-800'
                  }`
                }
              >
                <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-white/5 m-4 rounded-xl bg-surface-800/50 backdrop-blur">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-accent-light p-0.5">
              <div className="w-full h-full rounded-full bg-surface-900 flex items-center justify-center text-sm font-bold shadow-inner">
                {user?.name?.charAt(0) || 'U'}
              </div>
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-white/50 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-sm text-white/70 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 h-full overflow-y-auto relative">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-surface-900 via-surface-950 to-surface-950 -z-10" />
        <div className="p-8 max-w-7xl mx-auto min-h-full pb-20">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
