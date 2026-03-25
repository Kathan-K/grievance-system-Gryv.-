import React from 'react';
import { X, User, Tag, MapPin, MessageSquare, Shield, Clock, CheckCircle2, AlertCircle, XCircle, Star, ThumbsUp, ThumbsDown, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';
import TrackingPortfolio from './TrackingPortfolio';

const GrievanceDetailsModal = ({ isOpen, onClose, grievance, onOpenTracking }) => {
    const { user } = useContext(AuthContext);
    if (!grievance) return null;

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Resolved': return 'bg-emerald-500 text-white';
            case 'In Progress': return 'bg-blue-500 text-white';
            case 'Approved': return 'bg-indigo-500 text-white';
            case 'Rejected': return 'bg-rose-500 text-white';
            default: return 'bg-slate-500 text-white';
        }
    };

    const getFeedbackBadge = (satisfaction) => {
        if (!satisfaction || satisfaction === 'None') return null;
        return (
            <span className="flex items-center gap-1.5 bg-emerald-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                {satisfaction}
            </span>
        );
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
                    />
                    
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-4xl bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        {/* Header */}
                        <div className="p-8 border-b border-slate-100 flex justify-between items-start">
                            <div>
                                <h2 className="text-2xl font-black text-slate-900 leading-none mb-1">Grievance Details - {String(grievance.id).padStart(4, '0')}</h2>
                            </div>
                            <button 
                                onClick={onClose}
                                className="p-2 rounded-full bg-rose-500 text-white hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-8 space-y-10 custom-scrollbar">
                            <TrackingPortfolio status={grievance.status} date={grievance.createdAt} grievance={grievance} />
                            
                            {/* Metadata Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                                <div className="space-y-4">
                                    <DetailItem label="Created By" value={`${grievance.User?.name || 'User'} - ${grievance.User?.regNo || 'N/A'}`} />
                                    <DetailItem label="Category" value={grievance.category} />
                                    <DetailItem label="Sub Category" value={grievance.subCategory || 'N/A'} />
                                    <div className="flex items-center gap-3">
                                        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 w-32 shrink-0">Type</span>
                                        <span className="bg-indigo-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{grievance.type || 'Personal'}</span>
                                    </div>
                                </div>
                                
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3">
                                        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 w-32 shrink-0">Student Feedback</span>
                                        {getFeedbackBadge(grievance.satisfaction)}
                                    </div>
                                    {user.role === 'admin' && (
                                        <div className="flex items-center gap-3">
                                            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 w-32 shrink-0">Priority</span>
                                            <span className="bg-emerald-500 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{grievance.priority || 'Normal'}</span>
                                        </div>
                                    )}
                                    <DetailItem label="Participant Status" value="Owner" />
                                </div>
                            </div>

                            {/* Description Block */}
                            <div className="space-y-4">
                                <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-900">Description</h3>
                                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-slate-700 font-medium leading-relaxed">
                                    {grievance.description}
                                </div>
                            </div>

                            {/* Solution Block */}
                            {grievance.solution && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-900">Solution</h3>
                                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${getStatusStyle(grievance.status)}`}>
                                            {grievance.status}
                                        </div>
                                    </div>
                                    <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100 space-y-4">
                                         <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Solved By</p>
                                            <p className="text-slate-900 font-bold">Administrative Committee</p>
                                         </div>
                                         <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-1">Resolution Detail</p>
                                            <p className="text-slate-700 font-medium leading-relaxed">{grievance.solution}</p>
                                         </div>
                                    </div>
                                </div>
                            )}

                        </div>

                        {/* Footer Actions */}
                        <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
                            <button 
                                onClick={onOpenTracking}
                                className="flex items-center gap-2 px-6 h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20"
                            >
                                <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
                                View Grievance Tracking
                            </button>
                            <button 
                                onClick={onClose}
                                className="px-8 h-12 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-rose-500/20"
                            >
                                Close
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

const DetailItem = ({ label, value }) => (
    <div className="flex items-center gap-3">
        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 w-32 shrink-0">{label}</span>
        <span className="text-slate-900 font-bold text-sm">: {value}</span>
    </div>
);

export default GrievanceDetailsModal;
