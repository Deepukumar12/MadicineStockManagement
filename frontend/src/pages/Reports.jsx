import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  AlertTriangle, 
  FileSpreadsheet, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  Printer,
  Calendar
} from 'lucide-react';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import api from '../utils/api';
import { format } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

import io from 'socket.io-client';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, salesRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/sales') 
      ]);
      setStats(statsRes.data);
      setSalesData(salesRes.data);
    } catch (error) {
      console.error('Failed to fetch report data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Real-time updates
    const socket = io(window.location.origin.replace('5173', '5001'));
    
    socket.on('sale_created', () => {
      fetchData();
      toast.success('Live sales data updated', { icon: '📈' });
    });

    socket.on('medicine_updated', () => {
      fetchData();
    });

    return () => socket.disconnect();
  }, []);

  const barData = {
    labels: ['Medicines', 'Suppliers', 'Low Stock', 'Expired'],
    datasets: [
      {
        label: 'Count',
        data: stats ? [stats.totalMedicines, stats.totalSuppliers, stats.lowStock, stats.expiredMedicines] : [],
        backgroundColor: [
          'rgba(59, 130, 246, 0.6)',
          'rgba(147, 51, 234, 0.6)',
          'rgba(245, 158, 11, 0.6)',
          'rgba(239, 68, 68, 0.6)',
        ],
        borderRadius: 8,
      },
    ],
  };

  const lineData = {
    labels: salesData.slice(0, 7).reverse().map(s => format(new Date(s.createdAt), 'MMM dd')),
    datasets: [
      {
        label: 'Revenue (₹)',
        data: salesData.slice(0, 7).reverse().map(s => s.grandTotal),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="text-primary-500" />
            Analytics & Reports
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Deep dive into your pharmacy performance</p>
        </div>
        <button className="btn-primary flex items-center gap-2">
          <Printer size={20} />
          Print Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl border border-gray-100 dark:border-dark-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-lg flex items-center justify-center">
              <TrendingUp size={20} />
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">+12.5%</span>
          </div>
          <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Today's Revenue</p>
          <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-1">
            ₹{stats?.todaySales.toLocaleString() || '0'}
          </h3>
        </div>

        <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl border border-gray-100 dark:border-dark-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 text-amber-600 rounded-lg flex items-center justify-center">
              <AlertTriangle size={20} />
            </div>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">High Alert</span>
          </div>
          <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Low Stock Items</p>
          <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-1">
            {stats?.lowStock || '0'}
          </h3>
        </div>

        <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl border border-gray-100 dark:border-dark-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-lg flex items-center justify-center">
              <FileSpreadsheet size={20} />
            </div>
            <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-full">Monthly</span>
          </div>
          <p className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Monthly Revenue</p>
          <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-1">
            ₹{stats?.monthlyRevenue.toLocaleString() || '0'}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1 */}
        <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl border border-gray-100 dark:border-dark-border shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Inventory Breakdown</h3>
          <div className="h-64">
            <Bar data={barData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>

        {/* Chart 2 */}
        <div className="bg-white dark:bg-dark-surface p-6 rounded-2xl border border-gray-100 dark:border-dark-border shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Revenue Trend (Last 7 Sales)</h3>
          <div className="h-64">
            <Line data={lineData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      {/* Recent Sales Table */}
      <div className="bg-white dark:bg-dark-surface rounded-2xl border border-gray-100 dark:border-dark-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-dark-border flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Recent Transactions</h3>
          <button className="text-sm text-primary-600 font-semibold hover:underline">View All History</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 dark:bg-dark-bg text-gray-500 text-xs font-bold uppercase tracking-widest">
                <th className="px-6 py-4">Invoice #</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4">Total Amount</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-border">
              {salesData.slice(0, 10).map((sale) => (
                <tr key={sale._id} className="hover:bg-gray-50 dark:hover:bg-dark-bg transition-colors">
                  <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">{sale.invoiceNumber || 'INV-'+sale._id.slice(-5).toUpperCase()}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 flex items-center gap-2">
                    <Clock size={14} />
                    {format(new Date(sale.createdAt), 'MMM dd, hh:mm a')}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{sale.items.length} Items</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-gray-100 dark:bg-dark-bg rounded text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase">
                      {sale.paymentMethod}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-black text-gray-900 dark:text-white">₹{sale.grandTotal.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></div>
                      PAID
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
