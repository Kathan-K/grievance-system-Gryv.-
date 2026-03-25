import { useState, useEffect, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { Globe, ThumbsUp, MessageSquare, AlertCircle, ChevronRight, Share2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const PublicGrievances = () => {
    const [grievances, setGrievances] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    useEffect(() => {
        fetchPublicGrievances();
    }, []);

    const fetchPublicGrievances = async () => {
        try {
            const { data } = await api.get('/grievances/public');
            setGrievances(data);
        } catch (err) {
            console.error('Failed to fetch public grievances');
        } finally {
            setLoading(false);
        }
    };

    const handleVote = async (id, e) => {
        e.stopPropagation();
        try {
            await api.patch(`/grievances/${id}/vote`);
            fetchPublicGrievances();
        } catch (err) {
            // Soft feedback instead of alert
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-12 pb-20 px-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h1 className="text-5xl font-black text-text-primary tracking-tighter mb-2 italic">Student Voice</h1>
                    <p className="text-text-secondary text-lg font-medium">Collaborative resolution through community consensus.</p>
                </div>
                <div className="flex bg-bg-base border border-border-base rounded-2xl p-1 shadow-2xl">
                    <button className="px-6 py-2 rounded-xl bg-card-base text-text-primary font-bold text-sm">Most Recent</button>
                    <button className="px-6 py-2 rounded-xl text-text-secondary font-bold text-sm hover:text-text-primary transition-colors">Trending</button>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>
            ) : grievances.length === 0 ? (
                <div className="glass-morphism p-20 rounded-[2.5rem] text-center">
                    <Globe size={64} className="text-border-base mx-auto mb-6" />
                    <h2 className="text-2xl font-black text-text-secondary uppercase tracking-widest">Global silence.</h2>
                    <p className="text-text-secondary opacity-60 font-medium mt-2">No public cases have been recorded yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-8">
                    <AnimatePresence>
                        {grievances.map((g, i) => {
                            const hasVoted = g.votes.includes(user.id);
                            return (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    key={g.id}
                                    onClick={() => navigate(`/grievance/${g.id}`)}
                                    className="glass-morphism rounded-[2.5rem] overflow-hidden group cursor-pointer border-transparent hover:border-primary/30 transition-all duration-500 shadow-2xl hover:shadow-primary/5"
                                >
                                    <div className="p-8">
                                        <div className="flex justify-between items-start mb-6">
                                            <div className="flex gap-4 items-center">
                                                <div className="h-12 w-12 bg-bg-base rounded-2xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                                    <MessageSquare size={24} />
                                                </div>
                                                <div>
                                                    <h3 className="text-2xl font-black text-text-primary group-hover:text-primary transition-colors pr-4">{g.title}</h3>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-xs font-bold text-text-secondary">@{g.User?.name || 'anonymous'}</span>
                                                        <span className="h-1 w-1 bg-border-base rounded-full"></span>
                                                        <span className="text-xs font-bold text-text-secondary opacity-70">{new Date(g.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${g.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-bg-base text-text-secondary border-border-base'}`}>
                                                {g.status}
                                            </div>

                                        </div>

                                        <p className="text-text-secondary text-lg leading-relaxed font-medium line-clamp-2 md:pr-10">{g.description}</p>
                                    </div>

                                    <div className="bg-card-base px-8 py-5 flex items-center justify-between border-t border-border-base">

                                        <div className="flex items-center justify-between w-full">
                                            <div className="flex items-center gap-6">
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={(e) => handleVote(g.id, e)}
                                                    disabled={hasVoted}
                                                    className={`flex items-center gap-2.5 px-6 py-2.5 rounded-2xl transition-all font-black text-sm ${hasVoted ? 'bg-primary text-white shadow-xl shadow-primary/20' : 'bg-bg-base border border-border-base text-text-secondary hover:border-primary/50 hover:text-text-primary'}`}
                                                >
                                                    <ThumbsUp size={18} className={hasVoted ? 'animate-bounce' : ''} />
                                                    <span>{g.votes.length} {g.votes.length === 1 ? 'Support' : 'Supports'}</span>
                                                </motion.button>
                                                <div className="hidden sm:flex items-center gap-2 text-[10px] font-black uppercase tracking-tighter text-text-secondary opacity-40">
                                                    <AlertCircle size={14} />
                                                    <span>Vote if you face this issue</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <button className="p-2.5 bg-bg-base border border-border-base rounded-xl text-text-secondary hover:text-text-primary transition-colors"><Share2 size={18} /></button>
                                                <div className="h-10 w-10 flex items-center justify-center rounded-full bg-primary/10 text-primary opacity-0 group-hover:opacity-100 transition-all -translate-x-4 group-hover:translate-x-0">
                                                    <ChevronRight size={24} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default PublicGrievances;
