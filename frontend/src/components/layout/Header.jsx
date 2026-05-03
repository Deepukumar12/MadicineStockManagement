import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Bell, Search, Sun, Moon, LogOut, Menu } from 'lucide-react';

const Header = () => {
  const { logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  return (
    <header className="h-16 bg-white dark:bg-dark-surface border-b border-gray-200 dark:border-dark-border flex items-center justify-between px-4 sm:px-6 z-10 transition-colors duration-300">
      <div className="flex items-center gap-4">
        <button className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-dark-border">
          <Menu size={20} />
        </button>
        <div className="relative hidden sm:block">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            className="input-field pl-10 h-9 text-sm w-64 md:w-80"
            placeholder="Search medicines, batch, suppliers..."
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-dark-border transition-colors duration-200"
          title="Toggle Theme"
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <button className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-dark-border transition-colors duration-200">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-dark-surface"></span>
        </button>

        <div className="h-6 w-px bg-gray-200 dark:bg-dark-border mx-1"></div>

        <button
          onClick={logout}
          className="p-2 flex items-center gap-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200"
        >
          <LogOut size={20} />
          <span className="hidden sm:block text-sm font-medium">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
