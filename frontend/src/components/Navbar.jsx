import { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { LogOut, LayoutDashboard, FileText, Globe, User, Sun, Moon, Plus, Clock } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { theme, toggleTheme } = useContext(ThemeContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) {
        return (
            <nav className="fixed top-6 inset-x-0 mx-auto w-full max-w-6xl z-50 px-4">
                <div className="glass-morphism h-16 rounded-2xl flex items-center justify-between px-6 shadow-2xl">
                    <Link to="/login" className="flex items-center gap-2 group">
                        <div className="h-8 w-8 bg-gradient-to-tr from-primary to-blue-600 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
                            <FileText size={18} className="text-white" />
                        </div>
                        <span className="text-xl font-black tracking-tighter text-text-primary">Gryv<span className="text-primary">.</span></span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-xl bg-bg-base border border-border-base text-text-secondary hover:text-primary transition-all active:scale-95"
                        >

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={theme}
                                    initial={{ y: -10, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: 10, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                                </motion.div>
                            </AnimatePresence>
                        </button>
                    </div>
                </div>
            </nav>
        );
    }

    const NavLink = ({ to, icon: Icon, label }) => {
        const isActive = location.pathname === to;
        return (
            <Link
                to={to}
                className={`relative flex items-center gap-2.5 px-4 py-2 rounded-xl transition-all duration-300 group ${isActive ? 'text-primary' : 'text-text-secondary hover:text-text-primary'}`}
            >
                <Icon size={18} className={`${isActive ? 'text-primary' : 'text-text-secondary group-hover:text-text-primary'} transition-colors`} />
                <span className="font-semibold text-sm tracking-tight">{label}</span>
                {isActive && (
                    <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 bg-primary/5 border border-primary/20 rounded-xl -z-10 shadow-sm"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />

                )}
            </Link>
        );
    };

    return (
        <nav className="fixed top-6 inset-x-0 mx-auto w-full max-w-6xl z-50 px-4">
            <div className="glass-morphism h-16 rounded-2xl flex items-center justify-between px-6 shadow-2xl">
                <div className="flex items-center gap-12">
                    <Link to={user.role === 'admin' ? '/admin' : '/student'} className="flex items-center gap-2 group">
                        <div className="h-8 w-8 bg-gradient-to-tr from-primary to-blue-600 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform duration-300">
                            <FileText size={18} className="text-white" />
                        </div>
                        <span className="text-xl font-black tracking-tighter text-text-primary">Gryv<span className="text-primary">.</span></span>
                    </Link>

                    <div className="hidden md:flex items-center gap-2">
                        <NavLink to={user.role === 'admin' ? '/admin' : '/student'} icon={LayoutDashboard} label="Dashboard" />
                        {user.role === 'student' && <NavLink to="/submit-grievance" icon={Plus} label="Submit" />}
                        {user.role === 'student' && <NavLink to="/history" icon={Clock} label="Track History" />}
                        <NavLink to="/public-grievances" icon={Globe} label="Public Feed" />
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={toggleTheme}
                        className="p-2.5 rounded-xl bg-bg-base border border-border-base text-text-secondary hover:text-primary transition-all active:scale-95"
                    >

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={theme}
                                initial={{ y: -10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 10, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                            </motion.div>
                        </AnimatePresence>
                    </button>

                    <div className="h-8 w-[px] bg-border-base mx-2 opacity-10"></div>

                    <NotificationDropdown />

                    <div className="flex items-center gap-3 bg-card-base pl-2 pr-4 py-1.5 rounded-xl border border-border-base hover:border-primary/30 transition-colors group cursor-pointer">
                        <div className="relative">
                            {user.profilePhoto ? (
                                <img src={`http://localhost:5000${user.profilePhoto}`} alt="Profile" className="w-8 h-8 rounded-lg object-cover ring-2 ring-primary/20 group-hover:ring-primary/50 transition-all" />
                            ) : (
                                <div className="w-8 h-8 rounded-lg bg-bg-base flex items-center justify-center border border-border-base"><User size={14} className="text-text-secondary" /></div>
                            )}
                        </div>

                        <div className="hidden sm:block">
                            <p className="text-xs font-bold text-text-primary leading-none">{user.name.split(' ')[0]}</p>
                            <p className="text-[9px] text-text-secondary font-extrabold uppercase tracking-widest mt-0.5">{user.role}</p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="p-2.5 rounded-xl bg-bg-base border border-border-base text-text-secondary hover:text-red-400 hover:bg-red-400/10 transition-all active:scale-95"
                    >

                        <LogOut size={20} />
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
