import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { Loader2, LogIn, ShieldCheck, Mail, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = () => {
    const [role, setRole] = useState('student');
    const [email, setEmail] = useState('');
    const [adminId, setAdminId] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const loginPayload = role === 'admin'
                ? { adminId, password, role }
                : { email, password, role };

            const { data } = await api.post('/auth/login', loginPayload);
            login(data.user, data.token);
            navigate(data.user.role === 'admin' ? '/admin' : '/student');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Decorative Blob */}
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-md w-full space-y-8 glass-morphism p-10 rounded-3xl relative z-10"
            >
                <div className="text-center">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
                        className="mx-auto h-16 w-16 bg-gradient-to-tr from-primary to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/20 mb-6"
                    >
                        <ShieldCheck className="h-10 w-10 text-white" />
                    </motion.div>
                    <h2 className="text-4xl font-extrabold tracking-tight text-text-primary mb-2">
                        Welcome Back
                    </h2>
                    <p className="text-text-secondary font-medium lowercase tracking-widest text-xs uppercase text-center block w-full">
                        {role === 'admin' ? 'Administrator Access' : 'Student Grievance Management System'}
                    </p>
                </div>

                <div className="flex gap-4 p-1 bg-bg-base/50 rounded-2xl border border-border-base">
                    <button
                        type="button"
                        onClick={() => setRole('student')}
                        className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${role === 'student' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-secondary hover:text-text-primary'}`}
                    >
                        Student
                    </button>
                    <button
                        type="button"
                        onClick={() => setRole('admin')}
                        className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition-all ${role === 'admin' ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-secondary hover:text-text-primary'}`}
                    >
                        Admin
                    </button>
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm font-medium"
                    >
                        {error}
                    </motion.div>
                )}

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div className="relative group">
                            <label className="block text-sm font-semibold text-text-secondary mb-1.5 ml-1">
                                {role === 'admin' ? 'Administrator ID' : 'Email Address'}
                            </label>
                            <div className="relative">
                                {role === 'admin' ? (
                                    <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500 group-focus-within:text-primary transition-colors" />
                                ) : (
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within:text-primary transition-colors" />
                                )}
                                <input
                                    type={role === 'admin' ? 'text' : 'email'}
                                    required
                                    className="input-field !pl-16 h-14"
                                    placeholder={role === 'admin' ? 'ADM-XXXXX' : 'student@university.edu'}
                                    value={role === 'admin' ? adminId : email}
                                    onChange={(e) => role === 'admin' ? setAdminId(e.target.value) : setEmail(e.target.value)}
                                    autoComplete="off"
                                />
                            </div>
                        </div>
                        <div className="relative group">
                            <label className="block text-sm font-semibold text-text-secondary mb-1.5 ml-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-text-secondary group-focus-within:text-primary transition-colors" />
                                <input
                                    type="password"
                                    required
                                    className="input-field !pl-16 h-14"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="new-password"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center">
                            <input id="remember-me" type="checkbox" className="h-4 w-4 rounded border-border-base bg-bg-base text-primary focus:ring-primary/50" />
                            <label htmlFor="remember-me" className="ml-2 block text-text-secondary">Remember me</label>
                        </div>
                        <Link to="/forgot-password" size="sm" className="font-semibold text-primary hover:text-blue-400 transition-colors">
                            Forgot password?
                        </Link>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loading}
                        className="btn-primary w-full py-4 text-lg"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin h-6 w-6" />
                        ) : (
                            <>
                                <LogIn className="h-5 w-5" />
                                Sign In
                            </>
                        )}
                    </motion.button>
                </form>

                <p className="mt-8 text-center text-text-secondary">
                    New to the portal?{' '}
                    <Link to="/register" className="font-bold text-primary hover:text-blue-400 transition-all border-b border-transparent hover:border-primary">
                        Create an Account
                    </Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Login;
