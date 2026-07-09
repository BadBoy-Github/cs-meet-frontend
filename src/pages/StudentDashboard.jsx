import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MeetingCalendar } from '../components/MeetingCalendar';
import { Footer } from '../components/Footer';

export const StudentDashboard = () => {
  const navigate = useNavigate();
  const [liveMeetings, setLiveMeetings] = useState([]);
  const [previousMeetings, setPreviousMeetings] = useState([]);
  const [scheduledMeetings, setScheduledMeetings] = useState([]);
  const [meetingId, setMeetingId] = useState('');

  useEffect(() => {
    fetch('http://localhost:3000/api/meetings')
      .then(res => res.json())
      .then(data => {
        setLiveMeetings(data.filter(m => m.status === 'live'));
        setPreviousMeetings(data.filter(m => m.status === 'ended'));
        setScheduledMeetings(data.filter(m => m.status === 'scheduled'));
      });
  }, []);

  const handleJoinById = (e) => {
    e.preventDefault();
    if (meetingId) {
      navigate(`/meeting/${meetingId}`);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Student Dashboard</h1>
        </div>

        <div className="mb-6">
          <form onSubmit={handleJoinById} className="flex space-x-2">
            <input
              type="text"
              placeholder="Enter Meeting ID"
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
              className="flex-1 px-4 py-2 bg-white text-gray-800 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="submit"
              disabled={!meetingId}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50"
            >
              Join Meeting
            </button>
          </form>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Scheduled Meetings</h2>
          {scheduledMeetings.length > 0 ? (
            <MeetingCalendar meetings={scheduledMeetings} />
          ) : (
            <p className="text-gray-600">No scheduled meetings.</p>
          )}
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Live Meetings</h2>
          {liveMeetings.length > 0 ? (
            <MeetingCalendar meetings={liveMeetings} />
          ) : (
            <p className="text-gray-600">No live meetings currently.</p>
          )}
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Previous Meetings</h2>
          {previousMeetings.length > 0 ? (
            <MeetingCalendar meetings={previousMeetings} />
          ) : (
            <p className="text-gray-600">No previous meetings.</p>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};
