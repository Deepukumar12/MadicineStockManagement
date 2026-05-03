import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Pill, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Filter, 
  Download,
  AlertCircle,
  MoreVertical,
  ChevronRight,
  Package,
  Calendar,
  Layers
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

import io from 'socket.io-client';

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin' || user?.role === 'Pharmacist';

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    fetchMedicines();

    // Real-time updates
    const socket = io(window.location.origin.replace('5173', '5001'));
    
    socket.on('medicine_updated', () => {
      fetchMedicines(searchTerm);
      toast('Inventory updated', { icon: '💊' });
    });

    socket.on('medicine_deleted', () => {
      fetchMedicines(searchTerm);
    });

    return () => socket.disconnect();
  }, [searchTerm]);

  const fetchMedicines = async (keyword = '') => {
    try {
      setLoading(true);
      const { data } = await api.get(`/medicines?keyword=${keyword}`);
      setMedicines(data);
    } catch (error) {
      toast.error('Failed to fetch medicines');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMedicines(searchTerm);
  };

  const onSubmit = async (data) => {
    try {
      if (editingMedicine) {
        await api.put(`/medicines/${editingMedicine._id}`, data);
        toast.success('Medicine updated successfully');
      } else {
        await api.post('/medicines', data);
        toast.success('Medicine added successfully');
      }
      setIsModalOpen(false);
      setEditingMedicine(null);
      reset();
      fetchMedicines();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (medicine) => {
    setEditingMedicine(medicine);
    setIsModalOpen(true);
    // Set form values
    Object.keys(medicine).forEach(key => {
      if (key === 'expiryDate' || key === 'manufacturingDate') {
        setValue(key, format(new Date(medicine[key]), 'yyyy-MM-dd'));
      } else {
        setValue(key, medicine[key]);
      }
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      try {
        await api.delete(`/medicines/${id}`);
        toast.success('Medicine deleted');
        fetchMedicines();
      } catch (error) {
        toast.error('Failed to delete medicine');
      }
    }
  };

  const getStockStatus = (quantity) => {
    if (quantity <= 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' };
    if (quantity <= 50) return { label: 'Low Stock', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' };
    return { label: 'In Stock', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' };
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Pill className="text-primary-500" />
            Medicine Inventory
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage and track your pharmacy stock</p>
        </div>
        
        {isAdmin && (
          <button 
            onClick={() => {
              setEditingMedicine(null);
              reset();
              setIsModalOpen(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Medicine
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="bg-white dark:bg-dark-surface p-4 rounded-xl shadow-sm border border-gray-100 dark:border-dark-border flex flex-col md:flex-row gap-4">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by name, batch, or supplier..."
            className="input-field pl-10 h-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>
        <div className="flex gap-2">
          <button className="px-4 py-2 border border-gray-200 dark:border-dark-border rounded-lg text-gray-600 dark:text-gray-400 flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
            <Filter size={18} />
            Filters
          </button>
          <button className="px-4 py-2 border border-gray-200 dark:border-dark-border rounded-lg text-gray-600 dark:text-gray-400 flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-dark-bg border-b border-gray-100 dark:border-dark-border">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Medicine Name</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Batch & Category</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Expiry Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Price (GST)</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan="6" className="px-6 py-4"><div className="h-12 bg-gray-100 dark:bg-dark-bg rounded"></div></td>
                  </tr>
                ))
              ) : medicines.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">No medicines found</td>
                </tr>
              ) : (
                medicines.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center text-primary-600">
                          <Package size={20} />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.supplierName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">#{item.batchNumber}</span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Layers size={12} /> {item.category}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-gray-900 dark:text-white">{item.quantity}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${getStockStatus(item.quantity).color}`}>
                            {getStockStatus(item.quantity).label}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 italic">Rack: {item.rackNumber || 'N/A'}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <Calendar size={14} className="text-gray-400" />
                        {format(new Date(item.expiryDate), 'MMM dd, yyyy')}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900 dark:text-white">₹{item.price.toFixed(2)}</span>
                        <span className="text-xs text-emerald-600">GST: {item.gst}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {isAdmin && (
                          <>
                            <button 
                              onClick={() => handleEdit(item)}
                              className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button 
                              onClick={() => handleDelete(item._id)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          </>
                        )}
                        <button className="p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-bg rounded-lg">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-dark-surface w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
            <div className="px-6 py-4 bg-gray-50 dark:bg-dark-bg border-b border-gray-100 dark:border-dark-border flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingMedicine ? 'Edit Medicine' : 'Add New Medicine'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <Plus className="rotate-45" size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Medicine Name</label>
                  <input 
                    {...register('name', { required: 'Name is required' })}
                    className="input-field" 
                    placeholder="e.g. Paracetamol"
                  />
                  {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Batch Number</label>
                  <input 
                    {...register('batchNumber', { required: 'Batch is required' })}
                    className="input-field" 
                    placeholder="e.g. BAT-12345"
                  />
                  {errors.batchNumber && <p className="text-xs text-red-500 mt-1">{errors.batchNumber.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Supplier Name</label>
                  <input 
                    {...register('supplierName', { required: 'Supplier is required' })}
                    className="input-field" 
                    placeholder="e.g. Apex Pharma"
                  />
                  {errors.supplierName && <p className="text-xs text-red-500 mt-1">{errors.supplierName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                  <select 
                    {...register('category', { required: 'Category is required' })}
                    className="input-field"
                  >
                    <option value="">Select Category</option>
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Injection">Injection</option>
                    <option value="Ointment">Ointment</option>
                  </select>
                  {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Manufacturing Date</label>
                  <input 
                    type="date"
                    {...register('manufacturingDate', { required: 'Required' })}
                    className="input-field" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Expiry Date</label>
                  <input 
                    type="date"
                    {...register('expiryDate', { required: 'Required' })}
                    className="input-field" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity</label>
                  <input 
                    type="number"
                    {...register('quantity', { required: 'Required', min: 0 })}
                    className="input-field" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Unit Price (₹)</label>
                  <input 
                    type="number"
                    step="0.01"
                    {...register('price', { required: 'Required', min: 0 })}
                    className="input-field" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">GST (%)</label>
                  <input 
                    type="number"
                    {...register('gst')}
                    className="input-field" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rack Number</label>
                  <input 
                    {...register('rackNumber')}
                    className="input-field" 
                    placeholder="e.g. A-12"
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-dark-border">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 border border-gray-200 dark:border-dark-border rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold shadow-lg shadow-primary-500/20 transition-all"
                >
                  {editingMedicine ? 'Update Medicine' : 'Save Medicine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Medicines;
