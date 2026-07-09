import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { FaVideo, FaVideoSlash, FaMicrophone, FaMicrophoneSlash, FaUsers, FaDesktop, FaStopCircle, FaSignOutAlt } from 'react-icons/fa';
import { Footer } from '../components/Footer';

const SOCKET_URL = 'http://localhost:3000';

export const MeetingPage = () => {
  const { meetingId } = useParams();
  const navigate = useNavigate();
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [waitingParticipants, setWaitingParticipants] = useState([]);
  const [showWaitingRoom, setShowWaitingRoom] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userName, setUserName] = useState('');

  const socketRef = useRef(null);
  const peerRefs = useRef(new Map());
  const localStreamRef = useRef(null);

  useEffect(() => {
    localStreamRef.current = localStream;
  }, [localStream]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      const user = JSON.parse(userData);
      setUserName(user.name);
      setIsAdmin(user.role === 'admin_CSM');
    }
  }, []);

  const initializeStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
    } catch (err) {
      console.error('Media error:', err);
    }
  };

  useEffect(() => {
    initializeStream();
  }, []);

  useEffect(() => {
    if (!meetingId || !userName) return;

    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join-room', {
        roomId: meetingId,
        userName,
        isAdmin,
        userId: JSON.parse(localStorage.getItem('user')).id
      });
    });

    socket.on('participant-left', ({ userId }) => {
      setRemoteStreams(prev => {
        const next = new Map(prev);
        next.delete(userId);
        return next;
      });
      const peer = peerRefs.current.get(userId);
      if (peer) {
        peer.destroy();
        peerRefs.current.delete(userId);
      }
    });

    socket.on('signal', ({ userId, signal }) => {
      const peer = peerRefs.current.get(userId);
      if (peer) peer.signal(signal);
    });

    socket.on('waiting-room-update', (waitingList) => {
      setWaitingParticipants(waitingList);
    });

    return () => {
      socket.disconnect();
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [meetingId, userName, isAdmin]);

  const toggleVideo = () => {
    if (!localStream) return;
    const track = localStream.getVideoTracks()[0];
    if (track) {
      track.enabled = !videoEnabled;
      setVideoEnabled(!videoEnabled);
      socketRef.current?.emit('toggle-video', { roomId: meetingId, enabled: !videoEnabled });
    }
  };

  const toggleAudio = () => {
    if (!localStream) return;
    const track = localStream.getAudioTracks()[0];
    if (track) {
      track.enabled = !audioEnabled;
      setAudioEnabled(!audioEnabled);
      socketRef.current?.emit('toggle-audio', { roomId: meetingId, enabled: !audioEnabled });
    }
  };

  const startScreenShare = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      setScreenSharing(true);
      socketRef.current?.emit('screen-share-start', { roomId: meetingId });
      screenStream.getVideoTracks()[0].onended = () => {
        setScreenSharing(false);
        socketRef.current?.emit('screen-share-stop', { roomId: meetingId });
      };
    } catch (err) {
      console.error('Screen share error:', err);
    }
  };

  const stopScreenShare = () => {
    setScreenSharing(false);
    socketRef.current?.emit('screen-share-stop', { roomId: meetingId });
  };

  const leaveMeeting = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 flex overflow-hidden">
        <main className="flex-1 p-4 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {localStream && (
              <div className="relative bg-gray-200 rounded-lg overflow-hidden">
                <video autoPlay muted playsInline srcObject={localStream} className="w-full h-full object-cover" />
                <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded">
                  {userName} (You)
                </div>
              </div>
            )}
            {Array.from(remoteStreams.entries()).map(([userId, stream]) => (
              <div key={userId} className="relative bg-gray-200 rounded-lg overflow-hidden">
                <video autoPlay playsInline srcObject={stream} className="w-full h-full object-cover" />
                <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded">
                  Participant
                </div>
              </div>
            ))}
          </div>
        </main>

        <aside className="w-80 bg-gray-100 border-l flex flex-col">
          <div className="p-4 border-b">
            <h2 className="text-lg font-bold text-gray-800">Group Chat</h2>
          </div>
          <ChatPane meetingId={meetingId} />
        </aside>
      </div>

      <footer className="bg-gray-100 p-4 flex justify-center items-center space-x-4 border-t">
        <button onClick={toggleVideo} className={`p-3 rounded-full ${videoEnabled ? 'bg-gray-300 text-gray-800' : 'bg-red-600 text-white'}`}>
          {videoEnabled ? <FaVideo /> : <FaVideoSlash />}
        </button>
        <button onClick={toggleAudio} className={`p-3 rounded-full ${audioEnabled ? 'bg-gray-300 text-gray-800' : 'bg-red-600 text-white'}`}>
          {audioEnabled ? <FaMicrophone /> : <FaMicrophoneSlash />}
        </button>

        {isAdmin && (
          <button onClick={() => setShowWaitingRoom(true)} className="p-3 rounded-full bg-gray-300 text-gray-800 relative">
            <FaUsers />
            {waitingParticipants.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {waitingParticipants.length}
              </span>
            )}
          </button>
        )}

        {!screenSharing ? (
          <button onClick={startScreenShare} className="p-3 rounded-full bg-gray-300 text-gray-800">
            <FaDesktop />
          </button>
        ) : (
          <button onClick={stopScreenShare} className="p-3 rounded-full bg-blue-600 text-white">
            <FaStopCircle />
          </button>
        )}

        <button onClick={leaveMeeting} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center space-x-2">
          <FaSignOutAlt />
          <span>Leave</span>
        </button>
      </footer>

      {showWaitingRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-100 p-6 rounded-lg w-96">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Waiting Room</h3>
            {waitingParticipants.length > 0 ? (
              <div className="space-y-3">
                {waitingParticipants.map(p => (
                  <div key={p.userId} className="flex justify-between items-center bg-white p-3 rounded">
                    <span className="text-gray-800">{p.userName}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">No one in waiting room</p>
            )}
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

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