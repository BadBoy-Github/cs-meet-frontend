import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';

export const Forbidden = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-red-600 mb-4">403</h1>
          <p className="text-xl text-gray-600 mb-6">Access Forbidden</p>
          <p className="text-gray-500 mb-6">You don't have permission to access this page.</p>
          <Link to="/dashboard" className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700">
            Go to Dashboard
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
};