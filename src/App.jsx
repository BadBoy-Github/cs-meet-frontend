import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AdminDashboard } from './pages/AdminDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { MeetingRoom } from './pages/MeetingRoom';
import { MeetingPage } from './pages/MeetingPage';
import { Terms } from './pages/Terms';
import { Privacy } from './pages/Privacy';
import { NotFound } from './pages/NotFound';
import { Forbidden } from './pages/Forbidden';
import { GroupChat } from './pages/GroupChat';
import { PrivateChat } from './pages/PrivateChat';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="p-8">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">{children}</div>
    </div>
  );
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="p-8">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'admin_CSM') return <Navigate to="/forbidden" />;
  
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">{children}</div>
    </div>
  );
};

const StudentRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="p-8">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'admin_CSM') return <Navigate to="/admin/dashboard" />;
  
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header />
      <div className="flex-1">{children}</div>
    </div>
  );
};

const PublicRoute = ({ children }) => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {children}
    </div>
  );
};

const AppContent = () => {
  const { user } = useAuth();
  
  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <Register />
        </PublicRoute>
      } />
      
      <Route path="/" element={
        <PrivateRoute>
          <Navigate to={user?.role === 'admin_CSM' ? '/admin/dashboard' : '/dashboard'} />
        </PrivateRoute>
      } />
      
      <Route path="/admin/dashboard" element={
        <AdminRoute>
          <AdminDashboard />
        </AdminRoute>
      } />
      
      <Route path="/dashboard" element={
        <StudentRoute>
          <StudentDashboard />
        </StudentRoute>
      } />
      
      <Route path="/meeting/:meetingId" element={
        <PrivateRoute>
          <MeetingRoom />
        </PrivateRoute>
      } />
      
      <Route path="/meeting-live/:meetingId" element={
        <PrivateRoute>
          <MeetingPage />
        </PrivateRoute>
      } />
      
      <Route path="/terms" element={
        <PublicRoute>
          <Terms />
        </PublicRoute>
      } />
      
      <Route path="/privacy" element={
        <PublicRoute>
          <Privacy />
        </PublicRoute>
      } />
      
      <Route path="/group-chat" element={
        <PrivateRoute>
          <GroupChat />
        </PrivateRoute>
      } />
      
      <Route path="/private-chat" element={
        <PrivateRoute>
          <PrivateChat />
        </PrivateRoute>
      } />
      
      <Route path="/forbidden" element={
        <PublicRoute>
          <Forbidden />
        </PublicRoute>
      } />
      
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
};

export default App;
