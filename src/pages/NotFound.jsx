import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';

export const NotFound = () => {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-gray-800 mb-4">404</h1>
          <p className="text-xl text-gray-600 mb-6">Page not found</p>
          <Link to="/dashboard" className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700">
            Go to Dashboard
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
};