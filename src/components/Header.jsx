import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="bg-gray-100 p-4 flex justify-between items-center shadow">
      <h1
        className="text-xl font-bold text-gray-800 cursor-pointer"
        onClick={() => navigate(user?.role === 'admin_CSM' ? '/admin/dashboard' : '/dashboard')}
      >
        CS Meet
      </h1>
      <div className="flex items-center space-x-4">
        <span className="text-gray-600">Welcome, {user?.name}</span>
        <Link to="/group-chat" className="text-gray-800 hover:text-red-600">Group Chat</Link>
        <Link to="/private-chat" className="text-gray-800 hover:text-red-600">Private Chat</Link>
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Logout
        </button>
      </div>
    </header>
  );
};
