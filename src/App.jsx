import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import { Loader2 } from 'lucide-react';
import { Toaster } from 'react-hot-toast'; // Using exactly what was already installed

// Lazy Load Pages for Performance
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Lesson = lazy(() => import('./pages/Lesson'));
const FinalProject = lazy(() => import('./pages/FinalProject'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

const PageFallback = () => (
  <div className="flex-1 flex items-center justify-center min-h-[50vh]">
    <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
  </div>
);

/** After login: admins → /admin; students → optional deep link or /dashboard */
function HomeRedirect() {
  const { userProfile, loading, profileLoading } = useAuth();
  const location = useLocation();
  const redirectAfterAuth = location.state?.redirectAfterAuth;

  if (loading || profileLoading) return <PageFallback />;
  if (userProfile?.isAdmin) {
    return <Navigate to="/admin" replace />;
  }
  if (redirectAfterAuth && redirectAfterAuth !== '/login') {
    return <Navigate to={redirectAfterAuth} replace />;
  }
  return <Navigate to="/dashboard" replace />;
}

/** Student UI — mentors go to admin panel */
function StudentOnly({ children }) {
  const { userProfile, loading, profileLoading } = useAuth();
  if (loading || profileLoading) return <PageFallback />;
  if (userProfile?.isAdmin) return <Navigate to="/admin" replace />;
  return children;
}

/** Hide student dashboard for admins */
function DashboardForStudent({ children }) {
  const { userProfile, loading, profileLoading } = useAuth();
  if (loading || profileLoading) return <PageFallback />;
  if (userProfile?.isAdmin) return <Navigate to="/admin" replace />;
  return children;
}

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { currentUser, userProfile, loading, profileLoading } = useAuth();
  
  if (loading || profileLoading) return <PageFallback />;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (adminOnly && !userProfile?.isAdmin) return <Navigate to="/dashboard" replace />;
  
  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      <div className="hidden md:block w-72 shrink-0"><Sidebar /></div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Suspense fallback={<PageFallback />}>
            {children}
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-center" />
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/" element={<ProtectedRoute><HomeRedirect /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardForStudent><Dashboard /></DashboardForStudent></ProtectedRoute>} />
            <Route path="/lesson/:day" element={<ProtectedRoute><StudentOnly><Lesson /></StudentOnly></ProtectedRoute>} />
            <Route path="/final-project" element={<ProtectedRoute><StudentOnly><FinalProject /></StudentOnly></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
            <Route path="*" element={<ProtectedRoute><NotFound /></ProtectedRoute>} />
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}
