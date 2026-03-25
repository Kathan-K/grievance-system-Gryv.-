import { useState, useEffect } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area
} from 'recharts';
import { ArrowLeft, TrendingUp, PieChart as PieIcon, BarChart2, Activity, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminReports = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/grievances/stats');
                if (data && data.status && data.categories && data.trend) {
                    setStats(data);
                } else {
                    console.error('Invalid stats data structure:', data);
                    setStats(null);
                }
            } catch (err) {
                console.error('Failed to fetch stats', err);
                setStats(null);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>;
    if (!stats) return <div className="text-center py-20 text-text-secondary">Failed to load statistics.</div>;

    const statusData = stats.status.map(s => ({ name: s.status, value: parseInt(s.count) }));
    const categoryData = stats.categories.map(c => ({ name: c.category, value: parseInt(c.count) }));
    const trendData = stats.trend.map(t => ({ date: t.date, count: parseInt(t.count) }));

    return (
        <div className="max-w-7xl mx-auto pb-40 px-4 space-y-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <button
                        onClick={() => navigate('/admin')}
                        className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-4 font-bold transition-all group"
                    >
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                        <span>Return to Command Center</span>
                    </button>
                    <h1 className="text-4xl font-black text-text-primary tracking-tight flex items-center gap-4">
                        Analytical Intelligence
                        <Activity className="text-primary h-8 w-8" />
                    </h1>
                    <p className="text-text-secondary font-medium mt-1 uppercase tracking-widest text-[10px]">Strategic Oversight & Performance Metrics</p>
                </div>

                <div className="flex gap-4">
                    <div className="glass-morphism px-6 py-3 rounded-2xl flex items-center gap-3 border-emerald-500/20 bg-emerald-500/5">
                        <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        <span className="text-xs font-black text-emerald-400 uppercase tracking-widest text-[10px]">Real-time Updates</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Trend Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-morphism p-8 rounded-[2.5rem] min-h-[400px] flex flex-col"
                >
                    <div className="flex items-center gap-3 mb-8">
                        <Calendar className="text-primary" size={20} />
                        <h3 className="text-xl font-bold text-text-primary">Submission Velocity</h3>
                    </div>
                    <div className="flex-1 min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-base)" vertical={false} />
                                <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={10} fontWeight="bold" tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} />
                                <YAxis stroke="var(--text-secondary)" fontSize={10} fontWeight="bold" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-base)', borderRadius: '12px' }}
                                    itemStyle={{ color: 'var(--text-primary)', fontSize: '12px', fontWeight: 'bold' }}
                                />
                                <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Status Distribution */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="glass-morphism p-8 rounded-[2.5rem] min-h-[400px] flex flex-col"
                >
                    <div className="flex items-center gap-3 mb-8">
                        <PieIcon className="text-secondary" size={20} />
                        <h3 className="text-xl font-bold text-text-primary">Lifecycle Distribution</h3>
                    </div>
                    <div className="flex-1 min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    innerRadius={80}
                                    outerRadius={110}
                                    paddingAngle={8}
                                    dataKey="value"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px' }}
                                    itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                                />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Category Breakdown */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-2 glass-morphism p-8 rounded-[2.5rem] min-h-[400px] flex flex-col"
                >
                    <div className="flex items-center gap-3 mb-8">
                        <BarChart2 className="text-primary" size={20} />
                        <h3 className="text-xl font-bold text-text-primary">Departmental Impact Analysis</h3>
                    </div>
                    <div className="flex-1 min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-base)" vertical={false} />
                                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={10} fontWeight="bold" />
                                <YAxis stroke="var(--text-secondary)" fontSize={10} fontWeight="bold" />
                                <Tooltip
                                    cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                                    contentStyle={{ backgroundColor: 'var(--bg-base)', border: '1px solid var(--border-base)', borderRadius: '12px' }}
                                    itemStyle={{ color: 'var(--text-primary)', fontSize: '12px', fontWeight: 'bold' }}
                                />
                                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={60} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default AdminReports;
