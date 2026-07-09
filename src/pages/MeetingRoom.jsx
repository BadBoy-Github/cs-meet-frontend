import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaVideo, FaVideoSlash, FaMicrophone, FaMicrophoneSlash, FaCheckCircle, FaTimesCircle, FaArrowRight, FaUsers } from 'react-icons/fa';
import { io } from 'socket.io-client';
import { Footer } from '../components/Footer';

const SOCKET_URL = 'http://localhost:3000';

const PermissionRow = ({ label, granted, onGrant, isRequesting }) => (
  <div className="flex items-center justify-between bg-white p-3 rounded mb-2">
    <div className="flex items-center space-x-2">
      <span className="text-gray-800 font-medium">{label}</span>
      {granted !== null && (
        <span className={granted ? 'text-green-600' : 'text-red-600'}>
          {granted ? <FaCheckCircle /> : <FaTimesCircle />}
        </span>
      )}
    </div>
    <div className="flex items-center space-x-2">
      {!granted && (
        <button
          onClick={onGrant}
          disabled={isRequesting}
          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:opacity-50"
        >
          {isRequesting ? 'Requesting...' : 'Grant permission'}
        </button>
      )}
    </div>
  </div>
);

const ToggleRow = ({ label, enabled, onToggle, iconOn, iconOff, granted }) => (
  <div className="flex items-center justify-between bg-white p-3 rounded mb-2">
    <span className="text-gray-800 font-medium">{label}</span>
    <button
      onClick={onToggle}
      disabled={!granted}
      className={`px-4 py-1 rounded flex items-center space-x-2 ${enabled ? 'bg-gray-200 text-gray-800' : 'bg-red-600 text-white'} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <span>{enabled ? iconOn : iconOff}</span>
      <span>{enabled ? 'On' : 'Off'}</span>
    </button>
  </div>
);

const ChatPane = ({ meetingId }) => {
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState('');
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socketRef.current = socket;
    fetch('http://localhost:3000/api/messages/group')
      .then(res => res.json())
      .then(setMessages)
      .catch(() => setMessages([]));

    socket.on('group-message', (msg) => {
      setMessages(prev => {
        if (prev.some(m => m.createdAt === msg.createdAt && m.senderName === msg.senderName && m.content === msg.content)) {
          return prev;
        }
        return [...prev, msg];
      });
    });

    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    const user = JSON.parse(localStorage.getItem('user'));
    const role = user?.role === 'admin_CSM' ? 'admin' : 'student';
    socketRef.current.emit('group-message', {
      roomId: meetingId,
      userId: user.id,
      userName: user.name,
      userRole: role,
      content
    });
    setContent('');
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-3">
          {messages.map((msg, idx) => {
            const isOwn = msg.senderId === JSON.parse(localStorage.getItem('user'))?.id;
            return (
              <div key={idx} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xs p-3 rounded-lg ${msg.senderRole === 'admin' ? 'bg-red-100' : 'bg-blue-100'}`}>
                  <p className="font-semibold text-sm">{msg.senderName}</p>
                  <p className="text-gray-800">{msg.content}</p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <form onSubmit={sendMessage} className="p-4 bg-gray-200 flex space-x-2">
        <input
          type="text"
          placeholder="Type a message..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 px-4 py-2 bg-white text-gray-800 rounded focus:outline-none"
        />
        <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">Send</button>
      </form>
    </div>
  );
};

export const MeetingRoom = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin_CSM';

  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [cameraGranted, setCameraGranted] = useState(null);
  const [micGranted, setMicGranted] = useState(null);
  const [requestingCamera, setRequestingCamera] = useState(false);
  const [requestingMic, setRequestingMic] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [localStream, setLocalStream] = useState(null);
  const localStreamRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    localStreamRef.current = localStream;
    if (videoRef.current && localStream) {
      videoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    fetch(`http://localhost:3000/api/meetings/${meetingId}`)
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setMeeting)
      .catch(() => setMeeting({ error: true }))
      .finally(() => setLoading(false));
  }, [meetingId]);

  const startMeeting = async () => {
    setStarting(true);
    try {
      await fetch(`http://localhost:3000/api/admin/meetings/${meetingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ status: 'live' })
      });
      setMeeting(prev => prev ? { ...prev, status: 'live' } : prev);
    } catch (err) {
      console.error('Failed to start meeting:', err);
    } finally {
      setStarting(false);
    }
  };

  const ensureLocalStream = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      setCameraGranted(true);
      setMicGranted(true);
    } catch (err) {
      console.error('Media error:', err);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        setLocalStream(stream);
        setCameraGranted(true);
      } catch {
        setCameraGranted(false);
        setLocalStream(null);
      }

      try {
        await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
        setMicGranted(true);
      } catch {
        setMicGranted(false);
      }
    }
  }, []);

  useEffect(() => {
    ensureLocalStream();
  }, [ensureLocalStream]);

  const grantCamera = async () => {
    setRequestingCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      setLocalStream(stream);
      setCameraGranted(true);
    } catch (err) {
      console.error('Camera permission error:', err);
      setCameraGranted(false);
    } finally {
      setRequestingCamera(false);
    }
  };

  const grantMic = async () => {
    setRequestingMic(true);
    try {
      await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
      setMicGranted(true);
    } catch (err) {
      console.error('Mic permission error:', err);
      setMicGranted(false);
    } finally {
      setRequestingMic(false);
    }
  };

  const toggleVideo = () => {
    setVideoEnabled(prev => !prev);
  };

  const toggleAudio = () => {
    setAudioEnabled(prev => !prev);
  };

  const isLive = meeting && !meeting.error && meeting.status === 'live';
  const isEnded = meeting && !meeting.error && meeting.status === 'ended';

  if (loading) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading meeting...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!meeting || meeting.error) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-4xl w-full">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Meeting Room</h2>
              <p className="text-gray-600 mb-4">Enter a Meeting ID to join an existing meeting or set up your audio and video.</p>
            </div>
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1">
                <div className="bg-gray-50 p-6 rounded-lg mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
                    {localStream ? (
                      <video autoPlay muted playsInline ref={videoRef} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white text-sm">Camera preview will appear after granting permission</div>
                    )}
                    </div>
                    <div className="flex flex-col justify-center space-y-3">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">Audio & Video Configuration</h3>
                      <PermissionRow label="Camera" granted={cameraGranted} onGrant={grantCamera} isRequesting={requestingCamera} />
                      <PermissionRow label="Microphone" granted={micGranted} onGrant={grantMic} isRequesting={requestingMic} />
                      {(cameraGranted || micGranted) && (
                        <div className="bg-white p-3 rounded mt-2">
                          <p className="text-gray-700 font-medium mb-2">Toggle Controls</p>
                          <div className="flex flex-col space-y-2">
                            <ToggleRow label="Camera" enabled={videoEnabled} onToggle={toggleVideo} iconOn={<FaVideo />} iconOff={<FaVideoSlash />} granted={cameraGranted} />
                            <ToggleRow label="Microphone" enabled={audioEnabled} onToggle={toggleAudio} iconOn={<FaMicrophone />} iconOff={<FaMicrophoneSlash />} granted={micGranted} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      if (meetingId) navigate(`/meeting-live/${meetingId}`);
                    }}
                    className="w-full max-w-md bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    <span>Join meeting</span>
                    <FaArrowRight />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (isEnded) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Meeting Ended</h2>
            <p className="text-gray-600 mb-4">This meeting has ended.</p>
            <button onClick={() => navigate('/dashboard')} className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700">
              Back to Dashboard
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!isLive) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Meeting Not Started</h2>
            <p className="text-gray-600 mb-4">This meeting has not started yet.</p>
            {isAdmin ? (
              <button onClick={startMeeting} disabled={starting} className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50">
                {starting ? 'Starting...' : 'Start Meeting'}
              </button>
            ) : (
              <button onClick={() => navigate('/dashboard')} className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700">
                Back to Dashboard
              </button>
            )}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex-1 flex overflow-hidden">
      <main className="flex-1 flex flex-col p-4 overflow-y-auto">
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-full max-w-3xl">
            <div className="relative bg-black rounded-lg overflow-hidden aspect-video mb-4">
              {localStream ? (
                <video autoPlay muted playsInline ref={videoRef} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-sm">Camera preview will appear after granting permission</div>
              )}
            </div>

            <div className="bg-gray-50 p-6 rounded-lg mb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col justify-center space-y-3">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Audio & Video Configuration</h3>
                  <PermissionRow label="Camera" granted={cameraGranted} onGrant={grantCamera} isRequesting={requestingCamera} />
                  <PermissionRow label="Microphone" granted={micGranted} onGrant={grantMic} isRequesting={requestingMic} />
                  {(cameraGranted || micGranted) && (
                    <div className="bg-white p-3 rounded mt-2">
                      <p className="text-gray-700 font-medium mb-2">Toggle Controls</p>
                      <div className="flex flex-col space-y-2">
                        <ToggleRow label="Camera" enabled={videoEnabled} onToggle={toggleVideo} iconOn={<FaVideo />} iconOff={<FaVideoSlash />} granted={cameraGranted} />
                        <ToggleRow label="Microphone" enabled={audioEnabled} onToggle={toggleAudio} iconOn={<FaMicrophone />} iconOff={<FaMicrophoneSlash />} granted={micGranted} />
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-gray-400 mb-4">
                      <FaUsers className="text-4xl mx-auto mb-2" />
                      <p className="text-sm">Waiting for participants</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate(`/meeting-live/${meetingId}`)}
              className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 flex items-center justify-center space-x-2"
            >
              <span>Join meeting</span>
              <FaArrowRight />
            </button>
          </div>
        </div>
      </main>

      <aside className="w-80 bg-gray-100 border-l flex flex-col">
        <div className="p-4 border-b">
          <h2 className="text-lg font-bold text-gray-800">Group Chat</h2>
        </div>
        <ChatPane meetingId={meetingId} />
      </aside>
    </div>
  );
};
