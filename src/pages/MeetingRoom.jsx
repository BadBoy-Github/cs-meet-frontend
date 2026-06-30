import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { FaVideo, FaVideoSlash, FaMicrophone, FaMicrophoneSlash, FaUsers, FaDesktop, FaStopCircle } from 'react-icons/fa';

const SOCKET_URL = 'http://localhost:3000';

export const MeetingRoom = () => {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState(new Map());
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [waitingParticipants, setWaitingParticipants] = useState([]);
  const [showWaitingRoom, setShowWaitingRoom] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  
  const socketRef = useRef(null);
  const peerRefs = useRef(new Map());

  useEffect(() => {
    const urlParts = window.location.pathname.split('/');
    const meetingId = urlParts[urlParts.length - 1];
    
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      const user = JSON.parse(userData);
      setUserName(user.name);
      setIsAdmin(user.role === 'admin_CSM');
      setRoomId(meetingId);
    }
  }, []);

  useEffect(() => {
    if (!roomId || !userName) return;
    
    const socket = io(SOCKET_URL);
    socketRef.current = socket;
    
    socket.on('connect', () => {
      socket.emit('join-room', {
        roomId,
        userName,
        isAdmin,
        userId: JSON.parse(localStorage.getItem('user')).id
      });
    });

    socket.on('participant-left', ({ userId }) => {
      setRemoteStreams(prev => {
        const newStreams = new Map(prev);
        newStreams.delete(userId);
        return newStreams;
      });
      const peer = peerRefs.current.get(userId);
      if (peer) {
        peer.destroy();
        peerRefs.current.delete(userId);
      }
    });

    socket.on('signal', ({ userId, signal }) => {
      const peer = peerRefs.current.get(userId);
      if (peer) {
        peer.signal(signal);
      }
    });

    socket.on('waiting-room-update', (waitingList) => {
      setWaitingParticipants(waitingList);
    });

    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => {
        setLocalStream(stream);
      })
      .catch(err => {
        console.error('Error accessing media devices:', err);
        alert('Could not access camera/microphone.');
      });

    return () => {
      socket.disconnect();
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [roomId, userName, isAdmin, localStream]);

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoEnabled;
        setVideoEnabled(!videoEnabled);
        socketRef.current?.emit('toggle-video', { roomId, enabled: !videoEnabled });
      }
    }
  };

  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioEnabled;
        setAudioEnabled(!audioEnabled);
        socketRef.current?.emit('toggle-audio', { roomId, enabled: !audioEnabled });
      }
    }
  };

  const startScreenShare = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      setScreenSharing(true);
      socketRef.current?.emit('screen-share-start', { roomId });
      
      screenStream.getVideoTracks()[0].onended = () => {
        setScreenSharing(false);
        socketRef.current?.emit('screen-share-stop', { roomId });
      };
    } catch (err) {
      console.error('Error starting screen share:', err);
    }
  };

  const stopScreenShare = () => {
    setScreenSharing(false);
    socketRef.current?.emit('screen-share-stop', { roomId });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <main className="flex-1 p-4 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full">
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

      <footer className="bg-gray-100 p-4 flex justify-center space-x-4">
        <button onClick={toggleVideo} className={`p-3 rounded-full ${videoEnabled ? 'bg-gray-300' : 'bg-red-600'}`}>
          {videoEnabled ? <FaVideo /> : <FaVideoSlash />}
        </button>
        
        <button onClick={toggleAudio} className={`p-3 rounded-full ${audioEnabled ? 'bg-gray-300' : 'bg-red-600'}`}>
          {audioEnabled ? <FaMicrophone /> : <FaMicrophoneSlash />}
        </button>

        {isAdmin && (
          <button onClick={() => setShowWaitingRoom(true)} className="p-3 rounded-full bg-gray-300 relative">
            <FaUsers />
            {waitingParticipants.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {waitingParticipants.length}
              </span>
            )}
          </button>
        )}

        {!screenSharing ? (
          <button onClick={startScreenShare} className="p-3 rounded-full bg-gray-300">
            <FaDesktop />
          </button>
        ) : (
          <button onClick={stopScreenShare} className="p-3 rounded-full bg-blue-600">
            <FaStopCircle />
          </button>
        )}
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
    </div>
  );
};