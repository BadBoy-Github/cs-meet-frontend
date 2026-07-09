import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import { format } from 'date-fns';
import { Footer } from '../components/Footer';

const SOCKET_URL = 'http://localhost:3000';

export const PrivateChat = () => {
  const { user } = useAuth();
  const [admins, setAdmins] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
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

    if (user.role === 'student') {
      fetch('http://localhost:3000/api/admins')
        .then(res => res.json())
        .then(setAdmins)
        .catch(() => setAdmins([]));
    } else if (user.role === 'admin_CSM') {
      fetch('http://localhost:3000/api/admin/messages/conversations', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      })
        .then(res => res.json())
        .then(data => {
          const convs = Object.values(data).map(c => c.user);
          setConversations(convs);
        })
        .catch(() => setConversations([]));
    }

    socket.on('private-message', (msg) => {
      setMessages(prev => {
        if (prev.some(m => m.createdAt === msg.createdAt && m.senderName === msg.senderName && m.content === msg.content)) {
          return prev;
        }
        return [...prev, msg];
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  useEffect(() => {
    if (!selectedChat) return;

    const recipientId = user.role === 'student' ? selectedChat : selectedChat;
    
    fetch(`http://localhost:3000/api/messages/private/${recipientId}`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(setMessages);
  }, [selectedChat, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!content.trim() || !selectedChat) return;

    const role = user.role === 'admin_CSM' ? 'admin' : 'student';
    const recipientId = selectedChat;

    socketRef.current.emit('private-message', {
      senderId: user.id,
      senderName: user.name,
      senderRole: role,
      recipientId,
      content
    });
    setMessages(prev => [...prev, { senderId: user.id, senderName: user.name, content, createdAt: new Date() }]);
    setContent('');
  };

  const getChatList = () => {
    if (user.role === 'student') {
      return admins.map(admin => ({
        id: admin._id,
        name: admin.name,
        role: 'admin'
      }));
    } else {
      return conversations.map(conv => ({
        id: conv.id,
        name: conv.name,
        role: 'student'
      }));
    }
  };

  const chatList = getChatList();

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="flex-1 flex overflow-hidden">
        <div className="w-1/3 bg-gray-100 p-4 border-r">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            {user.role === 'student' ? 'Trainers (Admins)' : 'Students'}
          </h2>
          <div className="space-y-2">
            {chatList.length > 0 ? (
              chatList.map(chat => (
                <button
                  key={chat.id}
                  onClick={() => setSelectedChat(chat.id)}
                  className={`w-full text-left p-2 rounded hover:bg-gray-200 ${
                    selectedChat === chat.id ? 'bg-red-100' : ''
                  }`}
                >
                  {chat.name}
                </button>
              ))
            ) : (
              <p className="text-gray-600">No chats available</p>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          {selectedChat ? (
            <>
              <div className="flex-1 p-4 overflow-y-auto">
                <h2 className="text-xl font-bold text-gray-800 mb-4">Private Chat</h2>
                <div className="space-y-3">
                  {messages.map((msg, idx) => {
                    const isOwn = msg.senderId === user.id || msg.senderName === user.name;
                    return (
                      <div key={idx} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs p-3 rounded-lg ${
                          isOwn ? 'bg-blue-100' : 'bg-red-100'
                        }`}>
                          <p className="font-semibold text-sm">{msg.senderName}</p>
                          <p className="text-gray-800">{msg.content}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {format(new Date(msg.createdAt), 'HH:mm')}
                          </p>
                        </div>
                      </div>
                    );
                  })}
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
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-600">
                {user.role === 'student' ? 'Select a trainer to start chatting' : 'Select a student to view messages'}
              </p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};
