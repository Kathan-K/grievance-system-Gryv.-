import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useContext, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';

// Lazy load pages for better performance
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const SubmitGrievance = lazy(() => import('./pages/SubmitGrievance'));
const PublicGrievances = lazy(() => import('./pages/PublicGrievances'));
const GrievanceDetail = lazy(() => import('./pages/GrievanceDetail'));
const AdminReports = lazy(() => import('./pages/AdminReports'));
const GrievanceHistory = lazy(() => import('./pages/GrievanceHistory'));

const LoadingSpinner = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary border-r-2 border-primary/30"></div>
    <p className="text-xs font-black uppercase tracking-[0.3em] text-text-secondary animate-pulse">Initializing Data...</p>
  </div>
);

const ProtectedRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="min-h-screen flex items-center justify-center bg-bg-dark"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} />;
  return children;
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-bg-base text-text-primary pb-20 pt-32 transition-colors duration-300">
            <Navbar />
            <div className="container mx-auto px-4">
              <Suspense fallback={<LoadingSpinner />}>
                <Routes>
                  <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
                  <Route path="/admin/reports" element={<ProtectedRoute role="admin"><AdminReports /></ProtectedRoute>} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/student" element={<ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>} />
                  <Route path="/submit-grievance" element={<ProtectedRoute role="student"><SubmitGrievance /></ProtectedRoute>} />
                  <Route path="/history" element={<ProtectedRoute role="student"><GrievanceHistory /></ProtectedRoute>} />
                  <Route path="/public-grievances" element={<ProtectedRoute><PublicGrievances /></ProtectedRoute>} />
                  <Route path="/grievance/:id" element={<ProtectedRoute><GrievanceDetail /></ProtectedRoute>} />
                  <Route path="/" element={<Navigate to="/login" />} />
                </Routes>
              </Suspense>
              <Chatbot />
            </div>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
