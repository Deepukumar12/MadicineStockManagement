import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Pill, 
  Users, 
  ShoppingCart, 
  FileBarChart,
  Settings
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/app', icon: <LayoutDashboard size={20} /> },
    { name: 'Medicines', path: '/app/medicines', icon: <Pill size={20} /> },
    { name: 'Suppliers', path: '/app/suppliers', icon: <Users size={20} /> },
    { name: 'Sales POS', path: '/app/sales', icon: <ShoppingCart size={20} /> },
    { name: 'Reports', path: '/app/reports', icon: <FileBarChart size={20} /> },
  ];

  return (
    <div className="w-64 bg-white dark:bg-dark-surface border-r border-gray-200 dark:border-dark-border hidden md:flex flex-col shadow-sm z-10 transition-colors duration-300">
      <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-dark-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary-600 flex items-center justify-center text-white font-bold">
            MS
          </div>
          <span className="font-bold text-xl text-gray-900 dark:text-white">PharmaCare</span>
        </div>
      </div>
      
      <div className="flex-1 py-6 overflow-y-auto">
        <nav className="px-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors duration-200
                ${isActive 
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' 
                  : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-dark-border dark:hover:text-gray-200'}
              `}
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
          {user?.role === 'Admin' && (
            <NavLink
              to="/app/settings"
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors duration-200
                ${isActive 
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' 
                  : 'text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-dark-border dark:hover:text-gray-200'}
              `}
            >
              <Settings size={20} />
              Settings
            </NavLink>
          )}
        </nav>
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-dark-border">
        <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 dark:bg-slate-800 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-700 dark:text-primary-300 font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
