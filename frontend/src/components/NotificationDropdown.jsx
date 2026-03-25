import { useState, useEffect, useRef } from 'react';
import api from '../api';
import { Bell, CheckCircle2, MessageSquare, AlertCircle, X, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const NotificationDropdown = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            const { data } = await api.get('/notifications');
            if (Array.isArray(data)) {
                setNotifications(data);
                setUnreadCount(data.filter(n => !n.isRead).length);
            } else {
                setNotifications([]);
            }
        } catch (err) {
            console.error('Failed to fetch notifications');
            setNotifications([]);
        }
    };

    const markAsRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Failed to mark as read');
        }
    };

    const markAllRead = async () => {
        try {
            await api.patch('/notifications/read-all');
            setNotifications(notifications.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (err) {
            console.error('Failed to mark all as read');
        }
    };

    const handleNotificationClick = (n) => {
        if (!n.isRead) markAsRead(n.id);
        if (n.relatedGrievanceId) {
            navigate(`/grievance/${n.relatedGrievanceId}`);
            setIsOpen(false);
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`p-2.5 rounded-xl transition-all relative ${isOpen ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 h-4 w-4 bg-primary text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-slate-900 shadow-lg animate-pulse">
                        {unreadCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-3 w-80 sm:w-96 glass-morphism rounded-2xl shadow-2xl overflow-hidden border border-white/10 z-[100]"
                    >
                        <div className="p-4 border-b border-white/5 bg-white/2 flex justify-between items-center">
                            <h3 className="text-sm font-black text-white uppercase tracking-wider">Internal Alerts</h3>
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllRead}
                                    className="text-[10px] font-black text-primary hover:text-white uppercase tracking-widest transition-colors"
                                >
                                    Mark all read
                                </button>
                            )}
                        </div>

                        <div className="max-h-[400px] overflow-y-auto divide-y divide-white/5 custom-scrollbar">
                            {notifications.length > 0 ? (
                                notifications.map((n) => (
                                    <div
                                        key={n.id}
                                        onClick={() => handleNotificationClick(n)}
                                        className={`p-4 flex gap-4 cursor-pointer transition-colors group ${n.isRead ? 'opacity-60 grayscale-[0.5]' : 'bg-primary/5'}`}
                                    >
                                        <div className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center ${n.type === 'status_change' ? 'bg-indigo-500/20 text-indigo-400' :
                                            n.type === 'new_solution' ? 'bg-emerald-500/20 text-emerald-400' :
                                                'bg-blue-500/20 text-blue-400'
                                            }`}>
                                            {n.type === 'status_change' ? <AlertCircle size={18} /> :
                                                n.type === 'new_solution' ? <CheckCircle2 size={18} /> :
                                                    <MessageSquare size={18} />}
                                        </div>
                                        <div className="flex-1 space-y-1">
                                            <p className="text-xs font-medium text-slate-200 leading-relaxed group-hover:text-white transition-colors">{n.message}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                                                    {new Date(n.createdAt).toLocaleDateString()}
                                                </span>
                                                <ExternalLink size={12} className="text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>
                                        </div>
                                        {!n.isRead && (
                                            <div className="h-2 w-2 rounded-full bg-primary mt-2"></div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="p-10 text-center space-y-3">
                                    <Bell size={24} className="mx-auto text-slate-700" />
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Zero transmissions found</p>
                                </div>
                            )}
                        </div>

                        <div className="p-3 border-t border-white/5 bg-white/2 text-center">
                            <button className="text-[9px] font-black text-slate-500 hover:text-slate-300 uppercase tracking-widest transition-colors">Clear history cache</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationDropdown;
