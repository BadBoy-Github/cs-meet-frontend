import { useNavigate } from 'react-router-dom';
import { Footer } from '../components/Footer';

export const MeetingDetails = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="bg-gray-100 p-4 flex justify-between items-center shadow">
        <h1 className="text-xl font-bold text-gray-800 cursor-pointer" onClick={() => navigate('/dashboard')}>
          CS Meet
        </h1>
      </header>
      <div className="flex-1 p-8 flex items-center justify-center">
        <p className="text-gray-600">This meeting has ended or not started. Please go to the meeting page to join.</p>
      </div>
      <Footer />
    </div>
  );
};