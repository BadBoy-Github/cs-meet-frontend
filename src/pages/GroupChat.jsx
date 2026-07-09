import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import { format } from 'date-fns';
import { Footer } from '../components/Footer';

const SOCKET_URL = 'http://localhost:3000';

export const GroupChat = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState('');
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err);
    });

    fetch('http://localhost:3000/api/messages/group')
      .then(res => res.json())
      .then(setMessages)
      .catch(err => console.error('Failed to fetch group messages:', err));

    socket.on('group-message', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    const role = user.role === 'admin_CSM' ? 'admin' : 'student';
    socketRef.current.emit('group-message', {
      roomId: 'group-chat',
      userId: user.id,
      userName: user.name,
      userRole: role,
      content
    });
    setContent('');
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 p-4 overflow-y-auto">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Group Chat</h2>
        <div className="space-y-3">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.senderRole === 'admin' ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-xs p-3 rounded-lg ${
                msg.senderRole === 'admin' ? 'bg-red-100' : 'bg-blue-100'
              }`}>
                <p className="font-semibold text-sm">{msg.senderName}</p>
                <p className="text-gray-800">{msg.content}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {format(new Date(msg.createdAt), 'HH:mm')}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <form onSubmit={sendMessage} className="p-4 bg-gray-100 flex space-x-2">
        <input
          type="text"
          placeholder="Type a message..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 px-4 py-2 bg-white text-gray-800 rounded focus:outline-none"
        />
        <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
          Send
        </button>
      </form>
      <Footer />
    </div>
  );
};
