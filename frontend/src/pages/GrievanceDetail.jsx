import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { ArrowLeft, MessageSquare, CheckCircle, XCircle, Send, Shield, User, Clock, CheckCircle2, ChevronRight, AlertCircle, Info, Lock, Globe, ThumbsUp, ThumbsDown, Star, Edit, Save, X, File, Download, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import GrievanceReportTemplate from '../components/GrievanceReportTemplate';
import TrackingPortfolio from '../components/TrackingPortfolio';
import { useRef } from 'react';

const GrievanceDetail = () => {
    const { id } = useParams();
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [grievance, setGrievance] = useState(null);
    const [solution, setSolution] = useState('');
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({ 
        title: '', 
        description: '', 
        category: '', 
        visibility: '',
        priority: 'Normal',
        subCategory: '',
        committeeLevel: 'Department',
        type: 'personal'
    });
    const [isDownloading, setIsDownloading] = useState(false);
    const reportRef = useRef(null);

    useEffect(() => {
        fetchGrievance();
    }, [id]);

    const fetchGrievance = async () => {
        try {
            const { data } = await api.get(`/grievances/${id}`);
            setGrievance(data);
            setSolution(data.solution || '');
            setStatus(data.status);
            setEditData({
                title: data.title,
                description: data.description,
                category: data.category,
                visibility: data.visibility,
                subCategory: data.subCategory || '',
                type: data.type || 'personal'
            });
        } catch (err) {
            console.error('Error fetching grievance');
        } finally {
            setLoading(false);
        }
    };

    const handleAdminUpdate = async (overrideStatus, overrideSolution) => {
        try {
            const finalStatus = overrideStatus || status || 'Resolved';
            const finalSolution = overrideSolution || solution;
            await api.patch(`/grievances/${id}/status`, { status: finalStatus, solution: finalSolution });
            fetchGrievance();
            if (!overrideStatus) alert('Update successful');
        } catch (err) {
            alert('Update failed');
        }
    };

    const handleFeedback = async (satisfaction, reopen = false) => {
        try {
            await api.patch(`/grievances/${id}/feedback`, {
                satisfaction,
                reopenFlag: reopen
            });
            alert('Feedback submitted successfully');
            navigate('/dashboard');
        } catch (err) {
            alert('Feedback submission failed');
        }
    };

    const downloadPdf = async () => {
        if (!reportRef.current) return;
        setIsDownloading(true);
        try {
            const canvas = await html2canvas(reportRef.current, { 
                scale: 2, 
                useCORS: true,
                logging: false,
                allowTaint: true
            });
            
            const imgData = canvas.toDataURL("image/png");
            const pdf = new jsPDF("p", "mm", "a4");
            
            const imgWidth = 210; // A4 width in mm
            const pageHeight = 297; // A4 height in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            
            let heightLeft = imgHeight;
            let position = 0;

            // First page
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            // Subsequent pages if content overflows
            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            pdf.save(`Grievance_Report_${grievance.id}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF report.');
        } finally {
            setIsDownloading(false);
        }
    };

    const handleStudentUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.patch(`/grievances/${id}`, editData);
            setIsEditing(false);
            fetchGrievance();
            alert('Grievance updated successfully');
        } catch (err) {
            alert(err.response?.data?.message || 'Update failed');
        }
    };

    if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>;
    if (!user) return <div className="text-center py-20 text-slate-400">Please log in to view this page.</div>;
    if (!grievance) return <div className="text-center py-20 text-slate-400">Grievance not found.</div>;

    const isOwner = grievance.createdBy === user.id;

    return (
        <div className="max-w-5xl mx-auto pb-40 px-4">
            <motion.button
                whileHover={{ x: -4 }}
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-10 font-bold transition-all"
            >
                <ArrowLeft size={20} />
                <span>Back to Ledger</span>
            </motion.button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-10">
                    <TrackingPortfolio status={grievance.status} date={grievance.createdAt} grievance={grievance} />

                    {/* Main Content */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-morphism p-10 rounded-[2.5rem] relative"
                    >
                        {isOwner && ['Pending', 'Approved'].includes(grievance.status) && !isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="absolute top-10 right-10 p-3 rounded-2xl bg-white/5 hover:bg-primary/20 text-slate-400 hover:text-primary transition-all border border-white/5"
                            >
                                <Edit size={20} />
                            </button>
                        )}

                        {isEditing ? (
                            <form onSubmit={handleStudentUpdate} className="space-y-8">
                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-text-secondary block mb-3">Case Title</label>
                                    <input
                                        type="text"
                                        className="input-field text-xl"
                                        value={editData.title}
                                        onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-text-secondary block mb-3">Department Category</label>
                                        <select
                                            className="input-field"
                                            value={editData.category}
                                            onChange={(e) => setEditData({ ...editData, category: e.target.value })}
                                            required
                                        >
                                            <option value="Admission">Admission</option>
                                            <option value="Examination">Examination</option>
                                            <option value="Finance">Finance</option>
                                            <option value="Discipline">Discipline</option>
                                            <option value="Academics">Academics</option>
                                            <option value="Hostel">Hostel</option>
                                            <option value="Infrastructure">Infrastructure</option>
                                            <option value="Transport">Transport</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-text-secondary block mb-3">Sub Category</label>
                                        <input
                                            type="text"
                                            className="input-field"
                                            placeholder="e.g. Marksheet Issue"
                                            value={editData.subCategory}
                                            onChange={(e) => setEditData({ ...editData, subCategory: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-text-secondary block mb-3">Case Type</label>
                                        <div className="flex p-1 bg-bg-base rounded-2xl border border-border-base">
                                            {['personal', 'public'].map((v) => (
                                                <button
                                                    key={v}
                                                    type="button"
                                                    onClick={() => setEditData({ ...editData, type: v })}
                                                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${editData.type === v ? 'bg-indigo-500 text-white shadow-lg' : 'text-text-secondary'}`}
                                                >
                                                    {v}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black uppercase tracking-[0.3em] text-text-secondary block mb-3">Public Disclosure</label>
                                        <div className="flex p-1 bg-bg-base rounded-2xl border border-border-base">
                                            {['private', 'public'].map((v) => (
                                                <button
                                                    key={v}
                                                    type="button"
                                                    onClick={() => setEditData({ ...editData, visibility: v })}
                                                    className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${editData.visibility === v ? 'bg-primary text-white shadow-lg' : 'text-text-secondary'}`}
                                                >
                                                    {v}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-text-secondary block mb-3">Incident Narrative</label>
                                    <textarea
                                        className="input-field min-h-[200px] p-6 text-lg"
                                        value={editData.description}
                                        onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                                        required
                                    ></textarea>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button
                                        type="submit"
                                        className="btn-primary flex-1 h-14"
                                    >
                                        <Save size={18} />
                                        <span>Commit Changes</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        className="flex-1 h-14 rounded-[2rem] bg-slate-800 hover:bg-slate-700 text-white font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
                                    >
                                        <X size={18} />
                                        <span>Discard</span>
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <div className="flex justify-between items-start mb-8 border-b border-white/5 pb-8">
                                    <div className="pr-4">
                                        <div className="flex flex-wrap items-center gap-3 mb-3">
                                            <span className="bg-primary/10 text-primary text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest border border-primary/20">Case Investigation</span>
                                            <span className="text-text-secondary font-bold text-xs uppercase tracking-tighter">ID: {String(grievance.id).padStart(4, '0')}</span>
                                        </div>
                                        <h1 className="text-4xl font-black text-text-primary leading-tight">{grievance.title}</h1>
                                    </div>
                                    <div className="flex flex-col items-end gap-3 flex-shrink-0">
                                        <div className={`px-6 py-2.5 rounded-2xl text-xs font-black uppercase tracking-[0.2em] border ${grievance.status === 'Resolved' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20' :
                                            grievance.status === 'Approved' ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/20' :
                                                grievance.status === 'Rejected' ? 'bg-rose-500/20 text-rose-400 border-rose-500/20' :
                                                    grievance.status === 'In Progress' ? 'bg-blue-500/20 text-blue-400 border-blue-500/20' :
                                                        'bg-bg-base text-text-secondary border-border-base'
                                            }`}>
                                            {grievance.status}
                                        </div>
                                        <button
                                            onClick={downloadPdf}
                                            disabled={isDownloading}
                                            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-50"
                                        >
                                            {isDownloading ? <div className="animate-spin w-4 h-4 border-2 border-white rounded-full border-t-transparent"></div> : <Download size={14} />}
                                            <span>Download PDF</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-text-secondary">Incident Narrative</h3>
                                    <p className="bg-card-base p-8 rounded-[2rem] text-text-primary text-lg leading-relaxed font-medium border border-border-base whitespace-pre-wrap font-sans">
                                        {grievance.description}
                                    </p>
                                </div>

                                {grievance.attachments && grievance.attachments.length > 0 && (
                                    <div className="space-y-6 pt-4">
                                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">Evidence & Attachments</h3>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                                            {grievance.attachments.map((file, idx) => {
                                                const isImage = /\.(jpg|jpeg|png|gif)$/i.test(file);
                                                return (
                                                    <a
                                                        key={idx}
                                                        href={`http://localhost:5000${file}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="group relative block aspect-video rounded-3xl bg-slate-900/50 border border-white/5 overflow-hidden transition-all hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10"
                                                    >
                                                        {isImage ? (
                                                            <img
                                                                src={`http://localhost:5000${file}`}
                                                                alt="Attachment"
                                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-slate-500">
                                                                <File size={32} />
                                                                <span className="text-[10px] font-black uppercase tracking-widest px-4 text-center truncate w-full">Document</span>
                                                            </div>
                                                        )}
                                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                                                            <div className="flex items-center gap-2 text-white text-[10px] font-black uppercase tracking-widest">
                                                                <ExternalLink size={14} />
                                                                <span>View Full</span>
                                                            </div>
                                                        </div>
                                                    </a>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </motion.div>

                    {/* Admin Response Section */}
                    {(grievance.solution || (user.role === 'admin' && grievance.status !== 'Rejected')) && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="glass-morphism p-10 rounded-[2.5rem] bg-primary/[0.03] border-primary/10"
                        >
                            <div className="flex items-center gap-4 mb-8">
                                <div className="h-12 w-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary/20">
                                    <Shield size={24} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-text-primary">Official Resolution</h2>
                                    <p className="text-text-secondary text-xs font-bold uppercase tracking-widest">Administrative Action Plan</p>
                                </div>
                            </div>

                            {user.role === 'admin' ? (
                                <form onSubmit={(e) => { e.preventDefault(); handleAdminUpdate(); }} className="space-y-6">
                                    <textarea
                                        className="input-field min-h-[180px] p-6 text-lg"
                                        placeholder="Provide detailed instructions or resolution for this student..."
                                        value={solution}
                                        onChange={(e) => setSolution(e.target.value)}
                                        required
                                    ></textarea>
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                                        <div className="flex p-1 bg-slate-900 rounded-2xl border border-white/5 w-full sm:w-auto overflow-x-auto">
                                            {['Approved', 'In Progress', 'Resolved', 'Rejected'].map((s) => (
                                                <button
                                                    key={s}
                                                    type="button"
                                                    onClick={() => setStatus(s)}
                                                    className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap ${status === s ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-500 hover:text-slate-300'}`}
                                                >
                                                    {s}
                                                </button>
                                            ))}
                                        </div>
                                        <motion.button
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            type="submit"
                                            className="btn-primary px-10 h-14 w-full sm:w-auto"
                                        >
                                            <Send size={18} />
                                            <span>Issue Update</span>
                                        </motion.button>
                                    </div>
                                </form>
                            ) : (
                                <div className="bg-slate-940 p-8 rounded-[2rem] border border-white/5">
                                    {grievance.solution ? (
                                        <p className="text-text-primary text-lg whitespace-pre-wrap leading-relaxed font-medium">{grievance.solution}</p>
                                    ) : (
                                        <div className="flex flex-col items-center py-10 opacity-40">
                                            <Clock size={40} className="mb-4" />
                                            <p className="font-black text-sm uppercase tracking-widest">Awaiting Administrative Review</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* Admin Actions (New Flow) */}
                    {user.role === 'admin' && grievance.status === 'Pending' && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-morphism p-10 rounded-[2.5rem] bg-indigo-500/[0.02] border-indigo-500/20"
                        >
                            <h3 className="text-2xl font-black text-text-primary mb-6 text-center">Administrative Oversight</h3>
                            <p className="text-text-secondary text-center mb-8 font-medium">Review the narrative and decide the initial course of action for this grievance.</p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <motion.button
                                    whileHover={{ scale: 1.02, y: -2 }}
                                    onClick={() => handleAdminUpdate('Approved', 'Case has been formally approved for investigation.')}
                                    className="flex items-center justify-center gap-3 p-6 rounded-[2rem] bg-emerald-500 hover:bg-emerald-400 text-white font-black transition-all shadow-2xl shadow-emerald-500/20"
                                >
                                    <CheckCircle size={24} />
                                    <span>Approve Case</span>
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.02, y: -2 }}
                                    onClick={() => handleAdminUpdate('Rejected', 'This grievance does not meet the necessary criteria for internal investigation.')}
                                    className="flex items-center justify-center gap-3 p-6 rounded-[2rem] bg-rose-500 hover:bg-rose-400 text-white font-black transition-all shadow-2xl shadow-rose-500/20"
                                >
                                    <XCircle size={24} />
                                    <span>Reject Case</span>
                                </motion.button>
                            </div>
                        </motion.div>
                    )}

                    {/* Feedback Section (Granular) - Now shown if a solution exists */}
                    {isOwner && grievance.solution && (grievance.satisfaction === 'None' || !grievance.satisfaction) && (
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="glass-morphism p-10 rounded-[2.5rem] border-emerald-500/20 bg-emerald-500/[0.02]"
                        >
                            <h3 className="text-2xl font-black text-text-primary mb-6 text-center">Resolution Performance</h3>
                            <p className="text-text-secondary text-center mb-8 font-medium">How would you rate the effectiveness of the solution provided by the administration?</p>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                {[
                                    { label: 'Excellent', icon: <Star className="text-amber-400" /> },
                                    { label: 'Good', icon: <ThumbsUp className="text-emerald-400" /> },
                                    { label: 'Average', icon: <Info className="text-blue-400" /> },
                                    { label: 'Poor', icon: <ThumbsDown className="text-rose-400" /> }
                                ].map((rate) => (
                                    <motion.button
                                        key={rate.label}
                                        whileHover={{ scale: 1.05, y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => handleFeedback(rate.label)}
                                        className="flex flex-col items-center justify-center gap-3 p-6 rounded-3xl bg-card-base border border-border-base hover:border-primary/50 transition-all"
                                    >
                                        {rate.icon}
                                        <span className="font-black text-[10px] uppercase tracking-widest text-text-secondary">{rate.label}</span>
                                    </motion.button>
                                ))}
                            </div>
                            <div className="mt-8 pt-8 border-t border-white/5 flex flex-col items-center">
                                <p className="text-slate-500 text-xs font-medium mb-4 italic">Still not resolved? You may request a secondary review.</p>
                                <button
                                    onClick={() => handleFeedback('Poor', true)}
                                    className="text-rose-400 font-black text-xs uppercase tracking-widest hover:text-rose-300 transition-colors"
                                >
                                    Reopen Case for Internal Audit
                                </button>
                            </div>
                        </motion.div>
                    )}
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-morphism p-8 rounded-[2rem]"
                    >
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-text-secondary mb-6">Subject Identity</h4>
                        <div className="flex items-center gap-4 mb-8 p-3 rounded-2xl bg-bg-base border border-border-base">
                            <div className="h-14 w-14 bg-card-base rounded-xl overflow-hidden shadow-inner flex items-center justify-center border border-border-base">
                                {grievance.User?.profilePhoto ? (
                                    <img src={`http://localhost:5000${grievance.User.profilePhoto}`} className="w-full h-full object-cover" alt="Student" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-text-secondary font-black tracking-tighter text-2xl">?</div>
                                )}
                            </div>
                            <div>
                                <p className="text-text-primary font-black text-lg leading-none">{grievance.User?.name || 'Authorized User'}</p>
                                <p className="text-[10px] text-text-secondary font-bold uppercase tracking-widest mt-1">Requester</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                             <div className="flex items-center justify-between py-3 border-b border-white/5">
                                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Category</span>
                                <span className="text-xs font-bold text-white">{grievance.category} {grievance.subCategory && `(${grievance.subCategory})`}</span>
                            </div>
                            {user.role === 'admin' && (
                                <div className="flex items-center justify-between py-3 border-b border-white/5">
                                    <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Priority</span>
                                    <span className="bg-emerald-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{grievance.priority || 'Normal'}</span>
                                </div>
                            )}
                            <div className="flex items-center justify-between py-3 border-b border-white/5">
                                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Privacy</span>
                                <span className="text-xs font-bold text-white flex items-center gap-2">
                                    {grievance.visibility === 'public' ? <Globe size={14} className="text-blue-400" /> : <Lock size={14} className="text-amber-400" />}
                                    <span className="capitalize">{grievance.visibility}</span>
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-3 border-b border-white/5">
                                <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Created</span>
                                <span className="text-xs font-bold text-white">{new Date(grievance.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center justify-between py-3">
                                <span className="text-[10px] text-text-secondary font-black uppercase tracking-widest">Endorsed</span>
                                <span className="text-xs font-bold text-text-primary">{grievance.votes?.length || 0} Votes</span>
                            </div>
                        </div>
                    </motion.div>

                    {grievance.reopenFlag && (
                        <motion.div
                            initial={{ scale: 0.9 }}
                            animate={{ scale: 1 }}
                            className="bg-rose-500/10 border border-rose-500/20 p-8 rounded-[2rem] space-y-4"
                        >
                            <div className="flex items-center gap-3 text-rose-500">
                                <AlertCircle size={24} />
                                <h5 className="font-black text-xs uppercase tracking-widest">High Priority Case</h5>
                            </div>
                            <p className="text-slate-400 text-sm font-medium leading-relaxed">This case was reopened. Administration must re-evaluate the solution and provide an alternative fix.</p>
                        </motion.div>
                    )}

                    <div className="p-8 rounded-[2rem] bg-indigo-500/5 border border-white/5">
                        <div className="flex items-center gap-3 text-indigo-400 mb-4">
                            <Info size={20} />
                            <h5 className="font-black text-[10px] uppercase tracking-widest">Security Note</h5>
                        </div>
                        <p className="text-slate-500 text-xs font-medium italic">This communication channel is end-to-end encrypted and monitored for university compliance.</p>
                    </div>
                </div>
            </div>
            
            <GrievanceReportTemplate ref={reportRef} grievance={grievance} />
        </div>
    );
};


export default GrievanceDetail;
