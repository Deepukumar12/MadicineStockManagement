import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Users, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Mail, 
  Phone, 
  MapPin,
  Building2,
  FileText
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

import io from 'socket.io-client';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    fetchSuppliers();

    // Real-time updates
    const socket = io(window.location.origin.replace('5173', '5001'));
    
    socket.on('supplier_updated', () => {
      fetchSuppliers(searchTerm);
      toast('Supplier database updated', { icon: '🚚' });
    });

    socket.on('supplier_deleted', () => {
      fetchSuppliers(searchTerm);
    });

    return () => socket.disconnect();
  }, [searchTerm]);

  const fetchSuppliers = async (keyword = '') => {
    try {
      setLoading(true);
      const { data } = await api.get(`/suppliers?keyword=${keyword}`);
      setSuppliers(data);
    } catch (error) {
      toast.error('Failed to fetch suppliers');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchSuppliers(searchTerm);
  };

  const onSubmit = async (data) => {
    try {
      if (editingSupplier) {
        await api.put(`/suppliers/${editingSupplier._id}`, data);
        toast.success('Supplier updated successfully');
      } else {
        await api.post('/suppliers', data);
        toast.success('Supplier added successfully');
      }
      setIsModalOpen(false);
      setEditingSupplier(null);
      reset();
      fetchSuppliers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier);
    setIsModalOpen(true);
    Object.keys(supplier).forEach(key => {
      setValue(key, supplier[key]);
    });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      try {
        await api.delete(`/suppliers/${id}`);
        toast.success('Supplier deleted');
        fetchSuppliers();
      } catch (error) {
        toast.error('Failed to delete supplier');
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="text-primary-500" />
            Supplier Directory
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your medicine providers and contacts</p>
        </div>
        
        {isAdmin && (
          <button 
            onClick={() => {
              setEditingSupplier(null);
              reset();
              setIsModalOpen(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Supplier
          </button>
        )}
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-dark-surface p-4 rounded-xl shadow-sm border border-gray-100 dark:border-dark-border">
        <form onSubmit={handleSearch} className="relative w-full max-w-lg">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by supplier name, company, or email..."
            className="input-field pl-10 h-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </form>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-64 bg-white dark:bg-dark-surface rounded-2xl shadow-sm animate-pulse"></div>
          ))
        ) : suppliers.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white dark:bg-dark-surface rounded-2xl border border-dashed border-gray-200 dark:border-dark-border">
            <Users className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">No suppliers found</p>
          </div>
        ) : (
          suppliers.map((supplier) => (
            <div key={supplier._id} className="bg-white dark:bg-dark-surface rounded-2xl shadow-sm border border-gray-100 dark:border-dark-border overflow-hidden hover:shadow-md transition-all group">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/20 rounded-xl flex items-center justify-center text-primary-600">
                    <Building2 size={24} />
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isAdmin && (
                      <>
                        <button 
                          onClick={() => handleEdit(supplier)}
                          className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(supplier._id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{supplier.supplierName}</h3>
                <p className="text-sm text-primary-600 font-medium mb-4">{supplier.companyName}</p>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                    <Mail size={16} className="text-gray-400" />
                    {supplier.email}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                    <Phone size={16} className="text-gray-400" />
                    {supplier.phoneNumber}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                    <MapPin size={16} className="text-gray-400 shrink-0" />
                    <span className="line-clamp-1">{supplier.address}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                    <FileText size={16} className="text-gray-400" />
                    GST: {supplier.gstNumber}
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-gray-50 dark:bg-dark-bg border-t border-gray-100 dark:border-dark-border flex justify-between items-center">
                <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Active Supplier</span>
                <ChevronRight size={16} className="text-gray-400" />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-dark-surface w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
            <div className="px-6 py-4 bg-gray-50 dark:bg-dark-bg border-b border-gray-100 dark:border-dark-border flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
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
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Name</label>
                  <input 
                    {...register('supplierName', { required: 'Name is required' })}
                    className="input-field" 
                    placeholder="e.g. John Doe"
                  />
                  {errors.supplierName && <p className="text-xs text-red-500 mt-1">{errors.supplierName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Company Name</label>
                  <input 
                    {...register('companyName', { required: 'Company is required' })}
                    className="input-field" 
                    placeholder="e.g. Apex Pharma Ltd"
                  />
                  {errors.companyName && <p className="text-xs text-red-500 mt-1">{errors.companyName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                  <input 
                    {...register('phoneNumber', { required: 'Phone is required' })}
                    className="input-field" 
                    placeholder="+91 XXXXX XXXXX"
                  />
                  {errors.phoneNumber && <p className="text-xs text-red-500 mt-1">{errors.phoneNumber.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                  <input 
                    type="email"
                    {...register('email', { required: 'Email is required' })}
                    className="input-field" 
                    placeholder="supplier@email.com"
                  />
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">GST Number</label>
                  <input 
                    {...register('gstNumber', { required: 'GST Number is required' })}
                    className="input-field" 
                    placeholder="22AAAAA0000A1Z5"
                  />
                  {errors.gstNumber && <p className="text-xs text-red-500 mt-1">{errors.gstNumber.message}</p>}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Office Address</label>
                  <textarea 
                    {...register('address', { required: 'Address is required' })}
                    className="input-field min-h-[100px] py-2" 
                    placeholder="Full business address..."
                  />
                  {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address.message}</p>}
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
                  {editingSupplier ? 'Update Supplier' : 'Save Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;
