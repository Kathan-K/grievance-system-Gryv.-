import { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { Send, AlertCircle, Globe, Lock, ChevronRight, Loader2, Upload, X, File } from 'lucide-react';
import { motion } from 'framer-motion';

const SubmitGrievance = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'Academics',
        visibility: 'private',
        subCategory: '',
        type: 'personal'
    });
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        if (files.length + selectedFiles.length > 5) {
            setError('Maximum 5 files allowed');
            return;
        }
        setFiles([...files, ...selectedFiles]);
        setError('');
    };

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const data = new FormData();
        data.append('title', formData.title);
        data.append('description', formData.description);
        data.append('category', formData.category);
        data.append('visibility', formData.visibility);
        data.append('subCategory', formData.subCategory);
        data.append('type', formData.type);

        files.forEach(file => {
            data.append('attachments', file);
        });

        try {
            await api.post('/grievances', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            navigate('/student');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit grievance');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto pb-20 px-4">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10 text-center"
            >
                <h1 className="text-5xl font-black text-text-primary mb-3">Speak Your Mind</h1>
                <p className="text-text-secondary text-lg font-medium max-w-xl mx-auto">We're here to listen and resolve. Provide the details below to start the resolution process.</p>
            </motion.div>

            <div className="flex flex-col lg:flex-row gap-10">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex-1 space-y-8"
                >
                    <div className="glass-morphism p-10 rounded-[2.5rem] relative overflow-hidden">

                        {error && <div className="bg-red-500/10 text-red-400 border border-red-500/20 p-4 rounded-2xl mb-6 flex items-center gap-3 font-medium">
                            <AlertCircle size={20} />
                            {error}
                        </div>}

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary ml-1">Case Title</label>
                                <input
                                    type="text"
                                    className="input-field h-14 text-lg font-bold"
                                    placeholder="Summarize your concern..."
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary ml-1">Department Category</label>
                                    <select
                                        className="input-field h-14 font-bold appearance-none cursor-pointer"
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    >
                                        <option>Academics</option>
                                        <option>Hostel</option>
                                        <option>Financial</option>
                                        <option>Infrastructure</option>
                                        <option>Transport</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary ml-1">Sub Category</label>
                                    <input
                                        type="text"
                                        className="input-field h-14 font-bold"
                                        placeholder="e.g. Marksheet Issue"
                                        value={formData.subCategory}
                                        onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary ml-1">Case Type</label>
                                    <div className="flex p-1 bg-background-secondary rounded-2xl border border-border-base h-14">
                                        {['personal', 'public'].map((v) => (
                                            <button
                                                key={v}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, type: v })}
                                                className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${formData.type === v ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'text-text-secondary hover:text-text-primary'}`}
                                            >
                                                <span className="capitalize">{v}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary ml-1">Public Disclosure</label>
                                    <div className="flex p-1 bg-background-secondary rounded-2xl border border-border-base h-14">
                                        {['private', 'public'].map((v) => (
                                            <button
                                                key={v}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, visibility: v })}
                                                className={`flex-1 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${formData.visibility === v ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-secondary hover:text-text-primary'}`}
                                            >
                                                {v === 'private' ? <Lock size={16} /> : <Globe size={16} />}
                                                <span className="capitalize">{v}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary ml-1">Detailed Narrative</label>
                                <textarea
                                    className="input-field min-h-[200px] leading-relaxed resize-none p-6"
                                    placeholder="Describe what happened, when, and who was involved..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    required
                                ></textarea>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-text-secondary ml-1">Evidence & Attachments (Max 5)</label>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                                    {files.map((file, idx) => (
                                        <div key={idx} className="relative aspect-square rounded-2xl bg-background-secondary border border-border-base flex flex-col items-center justify-center p-2 group overflow-hidden">
                                            {file.type.startsWith('image/') ? (
                                                <img
                                                    src={URL.createObjectURL(file)}
                                                    alt="preview"
                                                    className="w-full h-full object-cover rounded-xl"
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center gap-1 text-text-secondary">
                                                    <File size={24} />
                                                    <span className="text-[10px] font-medium truncate w-full px-2 text-center">{file.name}</span>
                                                </div>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => removeFile(idx)}
                                                className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}

                                    {files.length < 5 && (
                                        <label className="aspect-square rounded-2xl border-2 border-dashed border-border-base hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center cursor-pointer group">
                                            <Upload className="text-text-secondary group-hover:text-primary transition-colors" size={24} />
                                            <span className="text-[10px] font-bold text-text-secondary group-hover:text-primary mt-2">Add File</span>
                                            <input
                                                type="file"
                                                className="hidden"
                                                multiple
                                                accept="image/*,.pdf"
                                                onChange={handleFileChange}
                                            />
                                        </label>
                                    )}
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full h-16 text-xl"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : <><Send size={24} /> Dispatch Grievance</>}
                            </motion.button>
                        </form>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:w-80 space-y-6"
                >
                    <div className="glass-morphism p-8 rounded-[2rem] border border-border-base">
                        <h3 className="text-text-primary font-bold mb-4 flex items-center gap-2">
                            <AlertCircle size={18} className="text-primary" />
                            Submission Guide
                        </h3>
                        <ul className="space-y-4 text-sm font-medium text-text-secondary">
                            <li className="flex gap-3">
                                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] shrink-0 mt-0.5">1</div>
                                <span>Be specific with dates, names, and locations.</span>
                            </li>
                            <li className="flex gap-3">
                                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] shrink-0 mt-0.5">2</div>
                                <span>Choose 'Public' if you think others face this issue.</span>
                            </li>
                            <li className="flex gap-3">
                                <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center text-primary text-[10px] shrink-0 mt-0.5">3</div>
                                <span>Administrators will respond within 24-48 hours.</span>
                            </li>
                        </ul>
                    </div>


                    <div className="bg-gradient-to-br from-primary/10 to-accent/5 p-8 rounded-[2rem] border border-border-base">
                        <p className="text-text-primary font-black text-xl mb-2">Need immediate help?</p>
                        <p className="text-text-secondary text-sm font-medium mb-4">For urgent matters, please visit the Student Affairs office directly.</p>
                        <button className="flex items-center gap-2 text-primary font-bold hover:underline">
                            Find Office <ChevronRight size={16} />
                        </button>
                    </div>

                </motion.div>
            </div>
        </div>
    );
};

export default SubmitGrievance;
