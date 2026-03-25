import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { Mail, Key, Loader2, ArrowLeft, CheckCircle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // 1: Email, 2: Code & Reset
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSendCode = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const trimmedEmail = email.trim().toLowerCase();
        try {
            await api.post('/auth/forgot-password', { email: trimmedEmail });
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send reset code');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await api.post('/auth/reset-password', { email, code, newPassword });
            setSuccess('Recovery successful! Returning to secure log in...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -z-10 animate-pulse"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md w-full glass-morphism p-10 rounded-[2.5rem] shadow-2xl relative"
            >
                <Link to="/login" className="inline-flex items-center gap-2 text-slate-500 hover:text-white mb-8 transition-colors group">
                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                    <span className="font-bold text-sm">Cancel Recovery</span>
                </Link>

                <div className="text-center mb-10">
                    <div className="h-16 w-16 bg-slate-900 border border-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                        <Key className="h-8 w-8 text-primary" />
                    </div>
                    <h1 className="text-3xl font-black text-white">Identity Recovery</h1>
                    <p className="text-slate-400 mt-2 font-medium italic">Follow the protocol to reset your security credentials.</p>
                </div>

                {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-rose-500/10 text-rose-400 border border-rose-500/20 p-4 rounded-2xl mb-6 text-sm font-medium">{error}</motion.p>}
                {success && <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="flex items-center gap-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-4 rounded-2xl mb-6 text-sm font-bold">
                    <CheckCircle size={20} />
                    <span>{success}</span>
                </motion.div>}

                <AnimatePresence mode="wait">
                    {step === 1 ? (
                        <motion.form
                            key="step1"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            onSubmit={handleSendCode}
                            className="space-y-6"
                        >
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-600 ml-1">Registered Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                    <input
                                        type="email"
                                        className="input-field !pl-16 h-14"
                                        placeholder="student@university.edu"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full h-14 text-lg"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : 'Request Reset Code'}
                            </motion.button>
                        </motion.form>
                    ) : (
                        <motion.form
                            key="step2"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            onSubmit={handleReset}
                            className="space-y-6"
                        >
                            <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 mb-2">
                                <p className="text-xs font-bold text-slate-400 text-center leading-relaxed">System has dispatched a code to <br /><span className="text-primary">{email}</span></p>
                            </div>

                            <div className="space-y-2 text-center">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-600">Verification Code</label>
                                <input
                                    type="text"
                                    className="w-full h-16 bg-slate-900 border border-white/5 rounded-2xl outline-none focus:border-primary/50 text-center text-3xl tracking-[0.5em] font-black text-white"
                                    placeholder="000000"
                                    maxLength={6}
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-600 ml-1">New Secure Password</label>
                                <input
                                    type="password"
                                    className="input-field h-14"
                                    placeholder="••••••••"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full h-14 text-lg"
                            >
                                {loading ? <Loader2 className="animate-spin" /> : <><ShieldCheck size={20} /> Update Security</>}
                            </motion.button>
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="w-full text-slate-500 text-xs font-bold hover:text-white transition-colors uppercase tracking-widest"
                            >
                                Try different email?
                            </button>
                        </motion.form>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};

export default ForgotPassword;
