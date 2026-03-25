import { useState, useEffect, useContext } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Users, AlertCircle, CheckSquare, MessageCircle, ChevronRight, Activity, TrendingUp, Search, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const [grievances, setGrievances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deptFilter, setDeptFilter] = useState(user?.department || '');
    const navigate = useNavigate();

    const fetchGrievances = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/grievances', {
                params: { department: deptFilter }
            });
            if (Array.isArray(data)) {
                setGrievances(data);
            } else {
                setGrievances([]);
                console.error('API returned non-array data:', data);
            }
        } catch (err) {
            console.error('Failed to fetch grievances', err);
            setGrievances([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchGrievances();
    }, [deptFilter]);

    const getStatusInfo = (status) => {
        switch (status) {
            case 'Resolved': return { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' };
            case 'Approved': return { color: 'text-indigo-500', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20' };
            case 'Rejected': return { color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20' };
            case 'In Progress': return { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' };
            default: return { color: 'text-text-secondary', bg: 'bg-slate-500/10', border: 'border-slate-500/20' };

        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12 pb-20">
            <div className="flex justify-between items-center bg-gradient-to-r from-bg-base to-bg-base/50 p-8 rounded-[2rem] border border-border-base">
                <div>
                    <h1 className="text-5xl font-black text-text-primary tracking-tighter mb-2 flex items-center gap-4">
                        Command Center
                        <div className="h-3 w-3 bg-emerald-500 rounded-full animate-ping"></div>
                    </h1>
                    <p className="text-text-secondary text-lg font-medium">Administration & Resolution Infrastructure</p>
                </div>
                <div className="hidden lg:flex items-center gap-6">
                    <button
                        onClick={() => navigate('/admin/reports')}
                        className="flex items-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary px-5 py-2.5 rounded-xl border border-primary/20 font-black text-[10px] uppercase tracking-widest transition-all group"
                    >
                        <BarChart2 size={16} className="group-hover:scale-110 transition-transform" />
                        Explore Intelligence
                    </button>
                    <div className="flex items-center gap-3 pl-6 border-l border-border-base">
                        <div className="text-right">
                            <p className="text-[10px] font-black uppercase text-text-secondary tracking-[0.2em]">Operational</p>
                            <p className="text-xs font-bold text-emerald-400">System Secure</p>
                        </div>
                        <Activity className="text-primary h-12 w-12 opacity-50" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Cases', count: grievances.length, icon: Users, color: 'blue' },
                    { label: 'Approved', count: grievances.filter(g => g.status === 'Approved').length, icon: CheckSquare, color: 'indigo' },
                    { label: 'Reopened', count: grievances.filter(g => g.reopenFlag).length, icon: MessageCircle, color: 'amber' },
                    { label: 'Resolved', count: grievances.filter(g => g.status === 'Resolved').length, icon: TrendingUp, color: 'emerald' },
                ].map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-morphism p-6 rounded-3xl group hover:border-primary/50 transition-all border border-border-base"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div className={`p-4 rounded-2xl bg-${stat.color === 'red' ? 'rose' : stat.color === 'amber' ? 'amber' : stat.color}-500/10 border border-${stat.color === 'red' ? 'rose' : stat.color === 'amber' ? 'amber' : stat.color}-500/20 text-${stat.color === 'red' ? 'rose' : stat.color === 'amber' ? 'amber' : stat.color}-500 group-hover:scale-110 transition-transform`}>
                                <stat.icon size={26} />
                            </div>
                            <TrendingUp size={20} className="text-text-secondary" />
                        </div>
                        <p className="text-4xl font-black text-text-primary leading-none mb-2">{stat.count}</p>
                        <p className="text-[10px] text-text-secondary font-extrabold uppercase tracking-widest">{stat.label}</p>
                    </motion.div>

                ))}
            </div>

            <div className="glass-morphism rounded-[2.5rem] overflow-hidden border border-border-base shadow-2xl">
                <div className="p-8 border-b border-border-base flex justify-between items-center bg-card-base">
                    <h2 className="text-2xl font-black text-text-primary flex items-center gap-3">
                        Submission Ledger
                        <span className="text-xs bg-primary/20 text-primary px-3 py-1 rounded-lg">Active Stream</span>
                    </h2>
                    <div className="flex items-center gap-4">
                        <select
                            value={deptFilter}
                            onChange={(e) => setDeptFilter(e.target.value)}
                            disabled={!!user?.department}
                            className={`bg-bg-base border border-border-base px-4 py-2 rounded-xl text-xs font-bold text-text-primary outline-none focus:border-primary/50 transition-all ${user?.department ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}
                        >
                            {!user?.department && <option value="">All Departments</option>}
                            <option value="Academics">Academics</option>
                            <option value="Hostel">Hostel</option>
                            <option value="Financial">Financial</option>
                            <option value="Infrastructure">Infrastructure</option>
                            <option value="Transport">Transport</option>
                            <option value="Other">Other</option>
                        </select>
                        <div className="relative">
                            <input type="text" placeholder="Search entries..." className="bg-bg-base border border-border-base pl-10 pr-4 py-2 rounded-xl text-sm text-text-primary outline-none focus:border-primary/50 transition-all" />
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="p-20 flex justify-center"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-primary"></div></div>
                ) : (
                    <div className="divide-y divide-border-base">
                        {grievances.map((g, i) => {
                            const info = getStatusInfo(g.status);
                            return (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    key={g.id}
                                    onClick={() => navigate(`/grievance/${g.id}`)}
                                    className="p-6 hover:bg-primary/[0.03] transition-all cursor-pointer flex justify-between items-center group"
                                >

                                    <div className="flex items-center gap-6">
                                        <div className="flex flex-col items-center justify-center bg-bg-base rounded-2xl p-4 w-20 border border-border-base group-hover:border-primary/30 transition-colors">
                                            <span className="text-[10px] text-text-secondary uppercase font-black">{new Date(g.createdAt).toLocaleString('default', { month: 'short' })}</span>
                                            <span className="text-2xl font-black text-text-primary leading-none mt-1">{new Date(g.createdAt).getDate()}</span>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3 mb-1.5">
                                                <h3 className="font-extrabold text-xl text-text-primary group-hover:text-primary transition-colors">{g.title}</h3>
                                                {g.reopenFlag && <span className="text-[9px] bg-rose-500/20 text-rose-500 px-2.5 py-1 rounded-full border border-rose-500/20 font-black uppercase tracking-tighter animate-pulse">Reopened</span>}
                                            </div>
                                            <div className="flex items-center gap-4 text-xs font-bold text-text-secondary">
                                                <span className="flex items-center gap-1.5 text-text-secondary"><Users size={14} /> {g.User?.name || 'Authorized Student'}</span>
                                                <span className="h-1 w-1 bg-border-base rounded-full"></span>
                                                <span>{g.category}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-8">
                                        <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${info.border} ${info.bg} ${info.color}`}>
                                            {g.status}
                                        </div>
                                        <ChevronRight className="text-text-secondary transition-transform group-hover:translate-x-2 group-hover:text-primary" />
                                    </div>
                                </motion.div>

                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
