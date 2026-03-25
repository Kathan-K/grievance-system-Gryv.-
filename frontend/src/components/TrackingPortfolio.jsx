import React from 'react';
import { CheckCircle2, Circle, XCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const TrackingPortfolio = ({ status, date, grievance }) => {
    const normalizedStatus = (status || '').toLowerCase();
    const hasSolution = grievance?.solution ? true : false;
    const isSatisfied = grievance?.satisfaction && grievance?.satisfaction !== 'None';
    
    const stages = [
        { 
            id: 1, 
            label: 'Grievance Created', 
            description: 'Grievance submitted by student and sent to committee for review.',
            isActive: true,
            isCompleted: true,
            timestamp: new Date(date).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit' })
        },
        { 
            id: 2, 
            label: 'Assigned to University Committee', 
            description: 'Grievance assigned to University Committee for review.',
            isActive: ['approved', 'in progress', 'resolved'].includes(normalizedStatus),
            isCompleted: ['approved', 'in progress', 'resolved'].includes(normalizedStatus),
            timestamp: null
        },
        { 
            id: 3, 
            label: 'Solution Submitted', 
            description: 'Committee has provided a solution for the grievance.',
            isActive: hasSolution || normalizedStatus === 'resolved',
            isCompleted: hasSolution || normalizedStatus === 'resolved',
            timestamp: null
        },
        { 
            id: 4, 
            label: 'Student Satisfied', 
            description: 'Student accepted the solution.',
            isActive: isSatisfied,
            isCompleted: isSatisfied,
            timestamp: null
        },
        { 
            id: 5, 
            label: 'Closed', 
            description: 'Grievance successfully resolved and closed.',
            isActive: normalizedStatus === 'resolved' && isSatisfied,
            isCompleted: normalizedStatus === 'resolved' && isSatisfied,
            timestamp: null
        }
    ];

    const isRejected = normalizedStatus === 'rejected';

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-white rounded-[2rem] shadow-2xl overflow-hidden border border-slate-100 p-8 sm:p-12"
        >
            {/* Background Illustration Placeholder (SVG style) */}
            <div className="absolute right-[-10%] bottom-[-5%] opacity-10 pointer-events-none">
                <svg width="400" height="400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                </svg>
            </div>

            <div className="flex justify-between items-start mb-12 relative z-10">
                <div>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight">Grievance Tracking</h3>
                    <div className="h-1 w-20 bg-indigo-500 rounded-full mt-2"></div>
                </div>
                {isRejected ? (
                    <div className="bg-rose-50 text-rose-600 px-6 py-2 rounded-2xl border border-rose-100 flex items-center gap-2">
                        <XCircle size={20} />
                        <span className="font-black text-xs uppercase tracking-widest">Case Rejected</span>
                    </div>
                ) : (
                    <button className="p-3 bg-rose-500 text-white rounded-full hover:bg-rose-600 transition-colors shadow-lg shadow-rose-500/20">
                        <XCircle size={20} />
                    </button>
                )}
            </div>

            <div className="relative z-10 ml-4 border-l-4 border-slate-100 pl-10 space-y-12">
                {stages.map((stage, idx) => (
                    <motion.div 
                        key={stage.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="relative"
                    >
                        {/* Status Icon on Line */}
                        <div className={`absolute left-[-54px] top-0 w-8 h-8 rounded-full flex items-center justify-center border-4 bg-white z-20 transition-all duration-500 ${stage.isActive ? 'border-emerald-500 text-emerald-500' : 'border-slate-100 text-slate-300'}`}>
                            {stage.isCompleted ? <CheckCircle2 size={18} fill="currentColor" className="text-white" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                            {stage.isCompleted && <div className="absolute inset-0 bg-emerald-500 rounded-full -z-10"></div>}
                        </div>

                        {/* Connection Segment highlighting */}
                        {stage.isCompleted && idx < stages.length - 1 && (
                            <div className="absolute left-[-54px] top-8 w-1 h-12 bg-emerald-500 -z-10 ml-[14px]"></div>
                        )}

                        <div className="space-y-1">
                            <h4 className={`text-lg font-black tracking-tight ${stage.isActive ? 'text-slate-800' : 'text-slate-400'}`}>
                                {stage.label}
                            </h4>
                            <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-md">
                                {stage.description}
                            </p>
                            {stage.timestamp && (
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">{stage.timestamp}</p>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Support Message or Action */}
            <div className="mt-16 pt-8 border-t border-slate-100 flex justify-end relative z-10">
                <button className="px-8 h-12 bg-rose-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20">
                    Close
                </button>
            </div>
        </motion.div>
    );
};

export default TrackingPortfolio;
