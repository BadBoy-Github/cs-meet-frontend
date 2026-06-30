import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AdminDashboard } from './pages/AdminDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { MeetingDetails } from './pages/MeetingDetails';
import { GroupChat } from './pages/GroupChat';
import { PrivateChat } from './pages/PrivateChat';
import { MeetingRoom } from './pages/MeetingRoom';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="p-8">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  return (
    <div className="min-h-screen bg-white">
      <Header />
      {children}
    </div>
  );
};

const AppContent = () => {
  const { user } = useAuth();
  
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route path="/" element={
        <PrivateRoute>
          <Navigate to={user?.role === 'admin_CSM' ? '/admin' : '/dashboard'} />
        </PrivateRoute>
      } />
      
      <Route path="/admin" element={
        <PrivateRoute>
          <AdminDashboard />
        </PrivateRoute>
      } />
      
      <Route path="/dashboard" element={
        <PrivateRoute>
          <StudentDashboard />
        </PrivateRoute>
      } />
      
      <Route path="/meeting/:meetingId" element={
        <PrivateRoute>
          <MeetingDetails />
        </PrivateRoute>
      } />
      
      <Route path="/meeting-room/:meetingId" element={
        <PrivateRoute>
          <MeetingRoom />
        </PrivateRoute>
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