import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { UserPlus, Loader2, Upload, Camera, Mail, User, Lock, ArrowRight, Building, Shield, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Register = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'student', department: '', adminId: '' });
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showOtp, setShowOtp] = useState(false);
    const [otp, setOtp] = useState('');
    const [verifying, setVerifying] = useState(false);
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => setPhotoPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        const data = new FormData();
        data.append('name', formData.name);
        data.append('email', formData.email);
        data.append('password', formData.password);
        data.append('role', formData.role);
        if (formData.role === 'admin') {
            data.append('department', formData.department);
            data.append('adminId', formData.adminId);
        }
        if (photo) data.append('profilePhoto', photo);

        try {
            const response = await api.post('/auth/register', data);
            const resData = response.data;
            if (resData.requireVerification) {
                setSuccess('Account created! Please check your email for the OTP. ✉️');
                setShowOtp(true);
            } else {
                setSuccess('Profile created successfully! ✨');
                setTimeout(() => navigate('/login'), 2000);
            }
        } catch (err) {
            console.error('[REGISTRATION_ERROR]', err);
            const backendMessage = err.response?.data?.message || err.response?.data?.error;
            setError(backendMessage || 'An unexpected error occurred. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setVerifying(true);
        setError('');
        try {
            await api.post('/auth/verify-registration', { email: formData.email, code: otp });
            setSuccess('Verification successful! Redirecting... 🚀');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Verification failed. Please check the code.');
        } finally {
            setVerifying(false);
        }
    };

    return (
        <div className="min-h-[90vh] flex items-center justify-center py-12 px-4 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[100px] -z-10"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl w-full glass-morphism rounded-[2.5rem] p-10 shadow-2xl relative"
            >
                <div className="flex flex-col md:flex-row gap-10 items-center">
                    <div className="flex-1 space-y-6">
                        <div>
                            <h1 className="text-4xl font-black text-text-primary leading-tight">Join the<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Grievance Portal</span></h1>
                            <p className="text-text-secondary mt-2 font-medium">Empowering students through transparent resolution.</p>
                        </div>

                        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-sm">{error}</div>}
                        {success && <div className="bg-accent/10 border border-accent/20 text-accent p-4 rounded-2xl text-sm font-bold flex items-center gap-2"><span>{success}</span></div>}

                        {!showOtp ? (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold ml-1 text-text-secondary uppercase tracking-widest text-[10px]">Full Name</label>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within:text-primary transition-colors" />
                                            <input type="text" required className="input-field !pl-16 h-14" placeholder="Kathan K" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} autoComplete="off" />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-bold ml-1 text-text-secondary uppercase tracking-widest text-[10px]">Email</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within:text-primary transition-colors" />
                                            <input type="email" required className="input-field !pl-16 h-14" placeholder="Kathan.ee22@bitsathy.ac.in" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} autoComplete="off" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold ml-1 text-text-secondary uppercase tracking-widest text-[10px]">User Role</label>
                                    <div className="flex gap-4 p-1 bg-bg-base/50 rounded-2xl border border-border-base">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, role: 'student' })}
                                            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${formData.role === 'student' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-secondary hover:text-text-primary'}`}
                                        >
                                            Student
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, role: 'admin' })}
                                            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${formData.role === 'admin' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-secondary hover:text-text-primary'}`}
                                        >
                                            Administrator
                                        </button>
                                    </div>
                                </div>

                                {formData.role === 'admin' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                                    >
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-bold ml-1 text-text-secondary uppercase tracking-widest text-[10px]">Department</label>
                                            <div className="relative group">
                                                <Building className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within:text-primary transition-colors" />
                                                <select
                                                    required={formData.role === 'admin'}
                                                    className="input-field !pl-16 h-14 appearance-none"
                                                    value={formData.department}
                                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                                >
                                                    <option value="" disabled>Select Department</option>
                                                    <option value="Academics">Academics</option>
                                                    <option value="Hostel">Hostel</option>
                                                    <option value="Financial">Financial</option>
                                                    <option value="Infrastructure">Infrastructure</option>
                                                    <option value="Transport">Transport</option>
                                                    <option value="Other">Other</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-bold ml-1 text-text-secondary uppercase tracking-widest text-[10px]">Admin ID</label>
                                            <div className="relative group">
                                                <Shield className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within:text-primary transition-colors" />
                                                <input type="text" required={formData.role === 'admin'} className="input-field !pl-16 h-14" placeholder="ADM-001" value={formData.adminId} onChange={(e) => setFormData({ ...formData, adminId: e.target.value })} />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                <div className="space-y-1.5">
                                    <label className="text-sm font-bold ml-1 text-text-secondary uppercase tracking-widest text-[10px]">Security Password</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within:text-primary transition-colors" />
                                        <input type="password" required className="input-field !pl-16 h-14" placeholder="Create a password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} autoComplete="new-password" />
                                    </div>
                                </div>

                                <button type="submit" disabled={loading} className="btn-primary w-full h-14 text-lg mt-4 group">
                                    {loading ? <Loader2 className="animate-spin" /> : <>Begin Registration <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} /></>}
                                </button>
                            </form>
                        ) : (
                            <motion.form
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                onSubmit={handleVerifyOtp}
                                className="space-y-8"
                            >
                                <div className="text-center">
                                    <p className="text-text-secondary font-medium leading-relaxed">We've sent a 4-digit security code to <br /><span className="text-text-primary font-black">{formData.email}</span></p>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-sm font-bold text-text-secondary uppercase tracking-[0.3em] text-[10px] text-center block w-full">Verification Code</label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={4}
                                        className="w-full bg-bg-base border-2 border-border-base rounded-[2rem] h-24 text-center text-5xl font-black tracking-[0.5em] text-primary focus:border-primary/50 transition-all outline-none shadow-inner"
                                        placeholder="0000"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                                    />
                                </div>

                                <button type="submit" disabled={verifying} className="btn-primary w-full h-14 text-lg group">
                                    {verifying ? <Loader2 className="animate-spin" /> : <>Verify & Complete <CheckCircle2 className="group-hover:scale-110 transition-transform" size={20} /></>}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setShowOtp(false)}
                                    className="w-full text-text-secondary text-xs font-bold uppercase tracking-widest hover:text-text-primary transition-colors"
                                >
                                    Back to Registration
                                </button>
                            </motion.form>
                        )}
                    </div>

                    <div className="w-full md:w-56 space-y-4 bg-bg-base/30 p-6 rounded-3xl border border-border-base flex flex-col items-center">
                        <h3 className="text-xs font-black text-text-secondary uppercase tracking-[0.2em] mb-2 text-center">Profile Identity</h3>
                        <div className="relative">
                            <div className="w-32 h-32 rounded-3xl bg-bg-base border-2 border-dashed border-border-base overflow-hidden flex items-center justify-center transform hover:rotate-2 transition-transform duration-300 shadow-xl">
                                {photoPreview ? (
                                    <img src={photoPreview} className="w-full h-full object-cover" alt="Preview" />
                                ) : (
                                    <Camera size={40} className="text-text-secondary" />
                                )}
                            </div>
                            <label className="absolute -bottom-2 -right-2 p-3 bg-primary rounded-2xl cursor-pointer shadow-lg shadow-primary/30 hover:bg-blue-600 transition-colors border-4 border-slate-900">
                                <Upload size={16} className="text-white" />
                                <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                            </label>
                        </div>
                        <p className="text-[10px] text-text-secondary text-center font-medium leading-relaxed mt-2 uppercase">Optional Profile Portrait<br />for Identification</p>
                    </div>
                </div>

                <p className="mt-10 pt-6 border-t border-border-base text-center text-text-secondary font-medium">
                    Part of the system already? <Link to="/login" className="text-primary hover:text-blue-400 font-bold transition-all ml-1">Log in here</Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Register;
