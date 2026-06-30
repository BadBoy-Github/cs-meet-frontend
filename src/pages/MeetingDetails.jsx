import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const MeetingDetails = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:3000/api/meetings/${meetingId}`)
      .then(res => res.json())
      .then(setMeeting)
      .finally(() => setLoading(false));
  }, [meetingId]);

  if (loading) return <div className="p-8">Loading...</div>;
  if (!meeting) return <div className="p-8">Meeting not found</div>;

  const isLive = meeting.status === 'live';
  const isEnded = meeting.status === 'ended';

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-2xl mx-auto bg-gray-100 p-6 rounded-lg">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">{meeting.title}</h1>
        
        <div className="space-y-3 mb-6">
          <p><strong>Meeting ID:</strong> {meeting.meetingId}</p>
          <p><strong>Admin:</strong> {meeting.adminName}</p>
          <p><strong>Scheduled:</strong> {new Date(meeting.scheduledAt).toLocaleString()}</p>
          <p><strong>Status:</strong> 
            <span className={`ml-2 px-2 py-1 rounded text-sm ${
              isLive ? 'bg-red-500 text-white' : 
              isEnded ? 'bg-gray-500 text-white' : 'bg-blue-500 text-white'
            }`}>
              {meeting.status}
            </span>
          </p>
          {meeting.description && <p><strong>Description:</strong> {meeting.description}</p>}
        </div>

        {isLive && user.role === 'student' && (
          <button
            onClick={() => navigate(`/meeting-room/${meetingId}`)}
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700"
          >
            Join Now
          </button>
        )}
        
        {isLive && user.role === 'admin_CSM' && (
          <button
            onClick={() => navigate(`/meeting-room/${meetingId}`)}
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700"
          >
            Start Meeting
          </button>
        )}

        {isEnded && (
          <p className="text-gray-600">This meeting has ended.</p>
        )}

        {!isLive && !isEnded && (
          <p className="text-gray-600">Meeting not yet started.</p>
        )}
      </div>
    </div>
  );
};