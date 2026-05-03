import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Pill, 
  ShieldCheck, 
  Zap, 
  BarChart3, 
  Users, 
  ArrowRight, 
  Layout,
  Layers,
  Activity,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f172a] transition-colors duration-500 overflow-x-hidden selection:bg-primary-500/30">
      {/* Premium Header */}
      <nav className="fixed top-0 w-full z-[100] bg-white/70 dark:bg-[#0f172a]/70 backdrop-blur-xl border-b border-gray-100 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-primary-500/20 ring-4 ring-primary-500/10">
              <Pill size={22} strokeWidth={2.5} />
            </div>
            <span className="text-xl font-black tracking-tight text-gray-900 dark:text-white uppercase italic">PharmaCare</span>
          </div>
          
          <div className="hidden lg:flex items-center gap-10">
            {['Ecosystem', 'Security', 'Enterprise'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                className="text-xs font-black text-gray-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-all uppercase tracking-[0.2em]"
              >
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-6">
            {user ? (
              <Link to="/app" className="group px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-full text-sm font-bold shadow-lg shadow-primary-500/25 transition-all flex items-center gap-2">
                Launch System <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <div className="flex items-center gap-4">
                <Link to="/login" className="text-sm font-bold text-gray-600 dark:text-slate-400 hover:text-primary-600 transition-colors">Sign In</Link>
                <Link to="/login" className="px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-full text-sm font-bold hover:scale-105 transition-all active:scale-95 shadow-xl">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Modern Hero */}
      <section className="relative pt-44 pb-32 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-500/10 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-indigo-500/10 rounded-full blur-[100px] animate-pulse delay-1000"></div>
        </div>

        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-500/10 border border-primary-500/20 text-primary-600 dark:text-primary-400 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-10">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
            </span>
            Next Generation ERP
          </div>
          
          <h1 className="text-5xl lg:text-8xl font-black text-gray-900 dark:text-white tracking-tighter leading-[0.9] mb-8">
            The Digital Pulse of <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-br from-primary-600 to-indigo-500">Modern Pharmacy.</span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg text-gray-500 dark:text-slate-400 font-medium leading-relaxed mb-12">
            A high-fidelity inventory and sales ecosystem engineered for enterprise-grade 
            performance. Secure, real-time, and precision-focused.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/login" className="w-full sm:w-auto px-10 py-5 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-black text-lg shadow-2xl shadow-primary-600/30 transition-all hover:-translate-y-1">
              Explore the Platform
            </Link>
            <button className="w-full sm:w-auto px-10 py-5 bg-white dark:bg-slate-800 border-2 border-gray-100 dark:border-slate-800 text-gray-900 dark:text-white rounded-2xl font-black text-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-all">
              Request Demo
            </button>
          </div>
        </div>

        {/* Abstract Product Display */}
        <div className="max-w-6xl mx-auto mt-24 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white dark:to-[#0f172a] z-10"></div>
          <div className="bg-gray-900 rounded-[2.5rem] p-4 shadow-2xl border border-gray-800 group overflow-hidden">
             <div className="bg-slate-800/50 rounded-[1.8rem] aspect-[16/9] flex items-center justify-center overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&q=80&w=2070" 
                  alt="Interface" 
                  className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-[2s]"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                   <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 text-white cursor-pointer hover:scale-110 transition-transform">
                      <Zap size={32} fill="currentColor" />
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* High-Level Value Props */}
      <section id="ecosystem" className="py-32 bg-gray-50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-4xl lg:text-6xl font-black text-gray-900 dark:text-white mb-8 tracking-tighter leading-tight">
                Designed for <br />
                Performance First.
              </h2>
              <div className="space-y-10">
                {[
                  { icon: Layers, title: "Unified Ecosystem", desc: "Consolidated medicines, suppliers, and sales data into a single source of truth." },
                  { icon: Activity, title: "Real-time Processing", desc: "Every transaction, stock update, and user action is broadcasted instantly across the network." },
                  { icon: BarChart3, title: "Predictive Analytics", desc: "Data visualization that empowers decision-makers with trend forecasting and stock optimization." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="shrink-0 w-12 h-12 bg-white dark:bg-slate-800 rounded-xl shadow-md flex items-center justify-center text-primary-600">
                      <item.icon size={24} />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{item.title}</h4>
                      <p className="text-gray-500 dark:text-slate-400 leading-relaxed font-medium">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-10 bg-primary-500/20 rounded-full blur-[100px] opacity-20"></div>
              <div className="relative bg-white dark:bg-slate-800 p-8 rounded-[3rem] border border-gray-100 dark:border-slate-700 shadow-2xl">
                 <div className="space-y-4">
                    <div className="h-4 w-1/2 bg-gray-100 dark:bg-slate-700 rounded-full"></div>
                    <div className="h-32 w-full bg-primary-500/5 dark:bg-primary-500/10 rounded-2xl flex items-center justify-center border-2 border-dashed border-primary-500/20">
                       <ShieldCheck className="text-primary-500 opacity-40" size={48} />
                    </div>
                    <div className="space-y-2">
                       <div className="h-3 w-full bg-gray-100 dark:bg-slate-700 rounded-full"></div>
                       <div className="h-3 w-3/4 bg-gray-100 dark:bg-slate-700 rounded-full"></div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-40 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <h2 className="text-4xl lg:text-7xl font-black text-gray-900 dark:text-white mb-10 tracking-tighter">
            Ready to deploy the <br /> future of pharmacy?
          </h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
             <Link to="/login" className="px-12 py-5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl font-black text-xl hover:scale-105 transition-all shadow-2xl">
                Get Started Now
             </Link>
             <button className="text-lg font-black text-gray-500 dark:text-slate-400 hover:text-primary-600 transition-colors flex items-center gap-2">
                Talk to an Expert <ArrowRight size={20} />
             </button>
          </div>
        </div>
      </section>

      <footer className="py-20 border-t border-gray-100 dark:border-slate-800 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-400 dark:text-slate-600">
           © 2024 PharmaCare Enterprise Systems
        </p>
      </footer>
    </div>
  );
};

export default Landing;
