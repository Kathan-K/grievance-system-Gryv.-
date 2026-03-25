import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Clock, CheckCircle2, AlertCircle, ChevronRight, MessageSquare, Search, Filter, XCircle, Star, ThumbsUp, ThumbsDown, Info, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StudentDashboard = () => {
    const [grievances, setGrievances] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchGrievances = async () => {
            try {
                const { data } = await api.get('/grievances');
                setGrievances(data);
            } catch (err) {
                console.error('Failed to fetch grievances');
            } finally {
                setLoading(false);
            }
        };
        fetchGrievances();
    }, []);

    const getStatusInfo = (status) => {
        switch (status) {
            case 'Resolved': return { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: CheckCircle2 };
            case 'In Progress': return { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Clock };
            case 'Approved': return { color: 'text-indigo-500', bg: 'bg-indigo-500/10', border: 'border-indigo-500/20', icon: ShieldCheck };
            case 'Rejected': return { color: 'text-rose-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20', icon: XCircle };
            default: return { color: 'text-text-secondary', bg: 'bg-slate-500/10', border: 'border-slate-500/20', icon: AlertCircle };

        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <motion.h1
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="text-5xl font-black tracking-tight text-text-primary mb-3"
                    >
                        My Workspace
                    </motion.h1>
                    <p className="text-text-secondary text-lg font-medium">Hello, {user.name.split(' ')[0]}! Track your active cases below.</p>
                </div>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                >
                    <Link
                        to="/submit-grievance"
                        className="btn-primary h-14 px-8 text-lg group"
                    >
                        <Plus size={24} className="group-hover:rotate-90 transition-transform" />
                        <span>Create Case</span>
                    </Link>
                </motion.div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Pending', count: grievances.filter(g => g.status === 'Pending').length, color: 'slate', icon: AlertCircle },
                    { label: 'Approved', count: grievances.filter(g => g.status === 'Approved').length, color: 'indigo', icon: ShieldCheck },
                    { label: 'In Progress', count: grievances.filter(g => g.status === 'In Progress').length, color: 'blue', icon: Clock },
                    { label: 'Resolved', count: grievances.filter(g => g.status === 'Resolved').length, color: 'emerald', icon: CheckCircle2 },
                ].map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-morphism p-6 rounded-3xl"
                    >
                        <div className="flex justify-between items-center mb-4">
                            <div className={`p-3 rounded-2xl bg-${stat.color}-500/10 border border-${stat.color}-500/20`}>
                                <stat.icon size={24} className={`text-${stat.label === 'In Progress' ? 'amber' : stat.color}-500`} />
                            </div>

                            <span className="text-4xl font-black text-text-primary">{stat.count}</span>
                        </div>
                        <p className="text-text-secondary font-bold uppercase tracking-widest text-xs">{stat.label}</p>
                    </motion.div>
                ))}
            </div>

            <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                    <h2 className="text-2xl font-black text-text-primary flex items-center gap-3">
                        Recent Grievances
                        <span className="text-xs bg-bg-base text-text-secondary px-3 py-1 rounded-full border border-border-base">{grievances.length} total</span>
                    </h2>
                    <div className="flex items-center gap-2">
                        <button className="p-2 text-text-secondary hover:text-text-primary transition-colors"><Search size={20} /></button>
                        <button className="p-2 text-text-secondary hover:text-text-primary transition-colors"><Filter size={20} /></button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-primary"></div></div>
                ) : grievances.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-morphism p-20 rounded-[2.5rem] text-center border-dashed border-2 border-border-base">
                        <div className="bg-bg-base/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"><MessageSquare size={32} className="text-text-secondary" /></div>
                        <h3 className="text-2xl font-bold text-text-primary">No active cases</h3>
                        <p className="text-text-secondary mt-2">When you submit a grievance, it will appear here.</p>
                    </motion.div>

                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        <AnimatePresence mode="popLayout">
                            {grievances.map((g, i) => {
                                const info = getStatusInfo(g.status);
                                return (
                                    <motion.div
                                        key={g.id}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        onClick={() => navigate(`/grievance/${g.id}`)}
                                        className="glass-morphism p-5 rounded-2xl hover:bg-primary/[0.03] transition-all cursor-pointer group border border-border-base hover:border-primary/20 flex flex-col sm:flex-row gap-6 items-start sm:items-center"
                                    >

                                        <div className={`p-4 rounded-xl ${info.bg} ${info.border} ${info.color} flex-shrink-0`}>
                                            <info.icon size={28} />
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-text-secondary bg-bg-base px-2 py-0.5 rounded border border-border-base">#{String(g.id).padStart(4, '0')}</span>
                                                <h3 className="text-xl font-bold text-text-primary group-hover:text-primary transition-colors truncate">{g.title}</h3>
                                                {g.satisfaction && g.satisfaction !== 'None' && (
                                                    <span className="flex items-center gap-1 bg-bg-base px-2 py-0.5 rounded-full border border-border-base">
                                                        {g.satisfaction === 'Excellent' && <Star size={10} className="text-amber-500 fill-amber-500" />}
                                                        {g.satisfaction === 'Good' && <ThumbsUp size={10} className="text-emerald-500" />}
                                                        {g.satisfaction === 'Average' && <Info size={10} className="text-blue-500" />}
                                                        {g.satisfaction === 'Poor' && <ThumbsDown size={10} className="text-rose-500" />}
                                                        <span className="text-[9px] font-black uppercase tracking-tighter text-text-secondary">{g.satisfaction}</span>
                                                    </span>
                                                )}

                                            </div>
                                            <p className="text-text-secondary text-sm line-clamp-1 font-medium">{g.description}</p>
                                        </div>

                                        <div className="flex items-center gap-8 text-right self-end sm:self-center">
                                            <div className="hidden lg:block">
                                                <p className="text-[10px] font-bold text-text-secondary uppercase tracking-tighter mb-0.5 text-left">Category</p>
                                                <p className="text-xs font-bold text-text-primary opacity-80">{g.category}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-bold text-text-primary">{new Date(g.createdAt).toLocaleDateString()}</p>
                                                <p className="text-[10px] text-text-secondary font-medium">Submitted</p>
                                            </div>
                                            <ChevronRight className="text-text-secondary group-hover:text-text-primary group-hover:translate-x-1 transition-all" size={24} />
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
