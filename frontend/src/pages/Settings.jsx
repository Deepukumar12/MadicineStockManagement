import React, { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  UserPlus, 
  Shield, 
  User, 
  Mail, 
  Trash2, 
  Moon, 
  Sun,
  Lock,
  RefreshCcw,
  Plus
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Settings = () => {
  const { user } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Staff'
  });

  const isAdmin = user?.role === 'Admin';

  useEffect(() => {
    if (isAdmin) {
      fetchUsers();
    }
  }, [isAdmin]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/auth/users');
      setUsers(data);
    } catch (error) {
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/register', newUser);
      toast.success('User created successfully');
      setIsModalOpen(false);
      setNewUser({ name: '', email: '', password: '', role: 'Staff' });
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create user');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-10">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <SettingsIcon className="text-primary-500" />
          Settings & Configuration
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your account and system preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="card p-6 flex flex-col items-center text-center">
          <div className="w-24 h-24 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center text-primary-600 mb-4 text-4xl font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">{user?.email}</p>
          <span className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-full text-xs font-bold uppercase">
            {user?.role}
          </span>
          
          <div className="w-full mt-8 pt-8 border-t border-gray-100 dark:border-dark-border space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                {darkMode ? <Moon size={18} /> : <Sun size={18} />}
                Dark Mode
              </div>
              <button 
                onClick={toggleTheme}
                className={`w-12 h-6 rounded-full transition-colors relative ${darkMode ? 'bg-primary-600' : 'bg-gray-200'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${darkMode ? 'left-7' : 'left-1'}`}></div>
              </button>
            </div>
          </div>
        </div>

        {/* User Management (Admin Only) */}
        <div className="lg:col-span-2 space-y-6">
          {isAdmin ? (
            <div className="card overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Shield size={20} className="text-primary-600" />
                  User Management
                </h3>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="px-3 py-1.5 bg-primary-600 text-white rounded-lg text-sm font-bold flex items-center gap-1 hover:bg-primary-700 transition-colors"
                >
                  <UserPlus size={16} /> Add User
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-dark-bg text-gray-500 text-[10px] font-bold uppercase tracking-widest">
                      <th className="px-6 py-3">User</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
                    {loading ? (
                      Array(3).fill(0).map((_, i) => (
                        <tr key={i} className="animate-pulse">
                          <td colSpan="4" className="px-6 py-4"><div className="h-8 bg-gray-100 dark:bg-dark-bg rounded"></div></td>
                        </tr>
                      ))
                    ) : (
                      users.map((u) => (
                        <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-dark-bg flex items-center justify-center text-gray-500 font-bold text-xs">
                                {u.name.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm font-bold text-gray-900 dark:text-white">{u.name}</p>
                                <p className="text-xs text-gray-500">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 bg-gray-100 dark:bg-dark-bg text-gray-600 dark:text-gray-400 rounded text-[10px] font-bold">
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 uppercase">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-600"></div> Active
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-gray-400 hover:text-red-500 p-1">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="card p-12 text-center flex flex-col items-center">
              <Lock size={48} className="text-gray-300 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Admin Access Required</h3>
              <p className="text-gray-500 mt-2">Only administrators can manage system users and advanced settings.</p>
            </div>
          )}

          <div className="card p-6 space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <RefreshCcw size={20} className="text-primary-600" />
              System Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 dark:bg-dark-bg rounded-xl">
                <p className="text-[10px] text-gray-500 uppercase font-bold">Software Version</p>
                <p className="text-lg font-black text-primary-600">v1.0.4-stable</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-dark-bg rounded-xl">
                <p className="text-[10px] text-gray-500 uppercase font-bold">Database Status</p>
                <p className="text-lg font-black text-emerald-600">Connected</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-dark-surface w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Add New User</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><Plus className="rotate-45" /></button>
            </div>
            <form onSubmit={handleCreateUser} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                <input 
                  type="text" 
                  required
                  className="input-field"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input 
                  type="email" 
                  required
                  className="input-field"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                <input 
                  type="password" 
                  required
                  className="input-field"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                <select 
                  className="input-field"
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                >
                  <option value="Staff">Staff</option>
                  <option value="Pharmacist">Pharmacist</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
