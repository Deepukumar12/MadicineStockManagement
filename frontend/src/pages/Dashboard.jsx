import React, { useState, useEffect } from 'react';
import { 
  Pill, 
  AlertTriangle, 
  CalendarX, 
  Users, 
  IndianRupee, 
  TrendingUp 
} from 'lucide-react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import api from '../utils/api';
import toast from 'react-hot-toast';
import io from 'socket.io-client';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const StatCard = ({ title, value, icon, color, trend }) => (
  <div className="card p-6 flex flex-col justify-between">
    <div className="flex justify-between items-start mb-4">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${color}`}>
        {icon}
      </div>
    </div>
    {trend && (
      <div className="flex items-center text-sm">
        <span className="text-green-500 font-medium flex items-center">
          <TrendingUp size={16} className="mr-1" />
          {trend}%
        </span>
        <span className="text-gray-400 ml-2">vs last month</span>
      </div>
    )}
  </div>
);


const Dashboard = () => {
  const [stats, setStats] = useState({
    totalMedicines: 0,
    lowStock: 0,
    expiredMedicines: 0,
    totalSuppliers: 0,
    todaySales: 0,
    monthlyRevenue: 0,
  });

  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/dashboard');
      setStats(data);
    } catch (error) {
      toast.error('Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Socket.io Real-time Updates
    const socket = io(window.location.origin.replace('5173', '5001'));

    socket.on('medicine_updated', () => {
      fetchStats();
      toast('Inventory updated', { icon: '🔄' });
    });

    socket.on('sale_created', () => {
      fetchStats();
      toast.success('Real-time sale tracked!');
    });

    return () => socket.disconnect();
  }, []);

  const revenueData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Revenue (₹)',
        data: [65000, 59000, 80000, 81000, 56000, 95000, stats.monthlyRevenue || 120000],
        fill: true,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const inventoryData = {
    labels: ['Healthy', 'Low Stock', 'Expired'],
    datasets: [
      {
        data: [stats.totalMedicines - stats.lowStock - stats.expiredMedicines, stats.lowStock, stats.expiredMedicines],
        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
        borderWidth: 0,
      },
    ],
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
        {[1,2,3,4,5,6].map(i => <div key={i} className="h-32 bg-gray-200 dark:bg-slate-800 rounded-xl"></div>)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
        <div className="flex gap-2">
          <button className="btn-secondary">Export Report</button>
          <button className="btn-primary">New Sale</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Medicines"
          value={stats.totalMedicines}
          icon={<Pill size={24} className="text-primary-600 dark:text-primary-400" />}
          color="bg-primary-50 dark:bg-primary-900/30"
        />
        <StatCard
          title="Low Stock Items"
          value={stats.lowStock}
          icon={<AlertTriangle size={24} className="text-amber-600 dark:text-amber-400" />}
          color="bg-amber-50 dark:bg-amber-900/30"
        />
        <StatCard
          title="Expired Medicines"
          value={stats.expiredMedicines}
          icon={<CalendarX size={24} className="text-red-600 dark:text-red-400" />}
          color="bg-red-50 dark:bg-red-900/30"
        />
        <StatCard
          title="Total Suppliers"
          value={stats.totalSuppliers}
          icon={<Users size={24} className="text-indigo-600 dark:text-indigo-400" />}
          color="bg-indigo-50 dark:bg-indigo-900/30"
        />
        <StatCard
          title="Today's Sales"
          value={`₹${stats.todaySales.toLocaleString()}`}
          icon={<IndianRupee size={24} className="text-green-600 dark:text-green-400" />}
          color="bg-green-50 dark:bg-green-900/30"
        />
        <StatCard
          title="Monthly Revenue"
          value={`₹${stats.monthlyRevenue.toLocaleString()}`}
          icon={<TrendingUp size={24} className="text-emerald-600 dark:text-emerald-400" />}
          color="bg-emerald-50 dark:bg-emerald-900/30"
          trend={12.5}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Revenue Analytics</h2>
          <div className="h-[300px]">
            <Line 
              data={revenueData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { grid: { color: 'rgba(156, 163, 175, 0.1)' } },
                  x: { grid: { display: false } }
                }
              }} 
            />
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Inventory Status</h2>
          <div className="h-[300px] flex items-center justify-center">
            <Doughnut 
              data={inventoryData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: { legend: { position: 'bottom' } }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
