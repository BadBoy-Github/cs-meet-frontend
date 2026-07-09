import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MeetingCalendar } from '../components/MeetingCalendar';
import { Footer } from '../components/Footer';

export const AdminDashboard = () => {
  const navigate = useNavigate();
  const [liveMeetings, setLiveMeetings] = useState([]);
  const [previousMeetings, setPreviousMeetings] = useState([]);
  const [scheduledMeetings, setScheduledMeetings] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [meetingIdInput, setMeetingIdInput] = useState('');

  useEffect(() => {
    fetch('http://localhost:3000/api/meetings')
      .then(res => res.json())
      .then(data => {
        setLiveMeetings(data.filter(m => m.status === 'live'));
        setPreviousMeetings(data.filter(m => m.status === 'ended'));
        setScheduledMeetings(data.filter(m => m.status === 'scheduled'));
      });
  }, []);

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    const scheduledAt = new Date(`${date}T${startTime}`);
    
    const res = await fetch('http://localhost:3000/api/admin/meetings', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ title, description, scheduledAt })
    });
    
    if (res.ok) {
      const newMeeting = await res.json();
      setScheduledMeetings([newMeeting, ...scheduledMeetings]);
      setShowCreateForm(false);
      setTitle('');
      setDescription('');
      setDate('');
      setStartTime('');
    }
  };

  const handleJoinById = (e) => {
    e.preventDefault();
    if (meetingIdInput) {
      navigate(`/meeting/${meetingIdInput}`);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Create Meeting
          </button>
        </div>

        <div className="mb-6">
          <form onSubmit={handleJoinById} className="flex space-x-2">
            <input
              type="text"
              placeholder="Enter Meeting ID to Join"
              value={meetingIdInput}
              onChange={(e) => setMeetingIdInput(e.target.value)}
              className="flex-1 px-4 py-2 bg-white text-gray-800 rounded focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="submit"
              disabled={!meetingIdInput}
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

      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-100 p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Create Meeting</h2>
            <form onSubmit={handleCreateMeeting} className="space-y-4">
              <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 bg-white text-gray-800 rounded"
                required
              />
              <textarea
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 bg-white text-gray-800 rounded"
              />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2 bg-white text-gray-800 rounded"
                required
              />
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-4 py-2 bg-white text-gray-800 rounded"
                required
              />
              <div className="flex space-x-2">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="flex-1 bg-gray-600 text-white py-2 rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
