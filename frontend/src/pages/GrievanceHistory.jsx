import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Filter, Download, MoreVertical, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GrievanceDetailsModal from '../components/GrievanceDetailsModal';

const GrievanceHistory = () => {
    const [grievances, setGrievances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedGrievance, setSelectedGrievance] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        fetchGrievances();
    }, []);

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

    const handleRowClick = (grievance) => {
        setSelectedGrievance(grievance);
        setIsModalOpen(true);
    };

    const getStatusBadge = (status) => {
        const styles = {
            'Resolved': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
            'In Progress': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
            'Approved': 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
            'Rejected': 'bg-rose-500/10 text-rose-500 border-rose-500/20',
            'Pending': 'bg-slate-500/10 text-slate-500 border-slate-500/20'
        };
        return (
            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${styles[status]}`}>
                {status}
            </span>
        );
    };

    const getPriorityBadge = (priority) => {
        return (
            <span className="bg-emerald-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                {priority || 'Normal'}
            </span>
        );
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
            {/* Header Area */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate(-1)}
                        className="p-2.5 rounded-xl bg-card-base hover:bg-white/10 text-text-secondary transition-all border border-border-base"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <h1 className="text-4xl font-black text-text-primary tracking-tight">Grievance History</h1>
                </div>

                <button 
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 px-6 h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                >
                    <ArrowLeft size={16} />
                    <span>Back</span>
                </button>
            </div>

            {/* Table Container */}
            <div className="glass-morphism rounded-[2.5rem] overflow-hidden border border-border-base shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-card-base border-b border-border-base">
                                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.2em] text-text-secondary">ID</th>
                                {user.role === 'admin' && <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.2em] text-text-secondary">Priority</th>}
                                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.2em] text-text-secondary text-right">Reported</th>
                                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.2em] text-text-secondary text-right">Feedback</th>
                                <th className="px-8 py-6 text-[11px] font-black uppercase tracking-[0.2em] text-text-secondary">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-border-base">
                            {loading ? (
                                <tr>
                                    <td colSpan={user.role === 'admin' ? 5 : 4} className="px-8 py-20 text-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-primary mx-auto"></div>
                                    </td>
                                </tr>
                            ) : grievances.length === 0 ? (
                                <tr>
                                    <td colSpan={user.role === 'admin' ? 5 : 4} className="px-8 py-20 text-center text-text-secondary font-bold uppercase tracking-widest">No history found</td>
                                </tr>

                            ) : (
                                grievances.map((g) => (
                                    <motion.tr 
                                        key={g.id}
                                        whileHover={{ backgroundColor: 'rgba(var(--color-primary), 0.02)' }}
                                        onClick={() => handleRowClick(g)}
                                        className="cursor-pointer transition-colors group"
                                    >
                                        <td className="px-8 py-6 font-bold text-text-secondary">{String(g.id).padStart(4, '0')}</td>
                                        {user.role === 'admin' && <td className="px-8 py-6">{getPriorityBadge(g.priority)}</td>}
                                        <td className="px-8 py-6 text-sm font-bold text-text-primary text-right">{new Date(g.createdAt).toLocaleDateString('en-GB')}</td>
                                        <td className="px-8 py-6 text-right">
                                            {g.satisfaction && g.satisfaction !== 'None' ? (
                                                <span className="bg-emerald-600 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm">
                                                    {g.satisfaction}
                                                </span>
                                            ) : (
                                                <span className="text-text-secondary font-black">-</span>
                                            )}
                                        </td>
                                        <td className="px-8 py-6">{getStatusBadge(g.status)}</td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Placeholder */}
                <div className="p-8 border-t border-border-base flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-text-secondary">
                    <div>Page 1 of 1</div>
                    <div className="flex items-center gap-4">
                        <span>Rows:</span>
                        <select className="bg-transparent border border-border-base rounded-lg px-2 py-1 outline-none">

                            <option>5</option>
                            <option>10</option>
                            <option>20</option>
                        </select>
                    </div>
                </div>
            </div>

            <GrievanceDetailsModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                grievance={selectedGrievance}
                onOpenTracking={() => navigate(`/grievance/${selectedGrievance.id}`)}
            />
        </div>
    );
};

export default GrievanceHistory;
