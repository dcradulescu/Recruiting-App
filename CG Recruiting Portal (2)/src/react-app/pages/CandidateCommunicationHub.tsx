import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, MessageSquare, Bell, Send,
  CheckCheck, Clock, User, Search
} from 'lucide-react';

interface Message {
  id: number;
  type: 'email' | 'sms' | 'notification';
  from: string;
  subject?: string;
  content: string;
  timestamp: string;
  read: boolean;
}

interface Conversation {
  id: number;
  recruiter: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
}

export default function CandidateCommunicationHub() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'messages' | 'notifications'>('messages');
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCommunications();
  }, []);

  const fetchCommunications = async () => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));

    setConversations([
      { id: 1, recruiter: 'Sarah Johnson', lastMessage: 'Great news! Your interview is confirmed for...', timestamp: '10:30 AM', unread: 2 },
      { id: 2, recruiter: 'Mike Thompson', lastMessage: 'Please review the attached documents before...', timestamp: 'Yesterday', unread: 0 },
      { id: 3, recruiter: 'HR Team', lastMessage: 'Welcome to the application process!', timestamp: 'Jan 15', unread: 0 },
    ]);

    setMessages([
      { id: 1, type: 'notification', from: 'System', content: 'Your application has been moved to the interview stage', timestamp: '2 hours ago', read: false },
      { id: 2, type: 'email', from: 'Sarah Johnson', subject: 'Interview Confirmation', content: 'Your interview is confirmed for January 25th at 2:00 PM', timestamp: '5 hours ago', read: false },
      { id: 3, type: 'sms', from: 'Recruitment', content: 'Reminder: Please complete your background check authorization', timestamp: 'Yesterday', read: true },
      { id: 4, type: 'notification', from: 'System', content: 'New training module available: Safety Protocols', timestamp: '2 days ago', read: true },
      { id: 5, type: 'email', from: 'HR Team', subject: 'Welcome!', content: 'Thank you for applying. We have received your application...', timestamp: 'Jan 15', read: true },
    ]);

    setLoading(false);
  };

  const unreadCount = messages.filter(m => !m.read).length;
  const totalUnreadConvo = conversations.reduce((acc, c) => acc + c.unread, 0);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;
    // Would send to API
    alert(`Message sent to ${selectedConversation.recruiter}`);
    setNewMessage('');
  };

  const filteredMessages = messages.filter(m =>
    m.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.from.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Link to="/portal/candidate" className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-blue-400" />
                Communication Hub
              </h1>
              <p className="text-slate-400 text-sm">View messages and notifications from recruiters</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-blue-500 border-t-transparent"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sidebar - Conversations */}
            <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
              <div className="p-4 border-b border-slate-700/50">
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => setActiveTab('messages')}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === 'messages'
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                    }`}
                  >
                    Messages
                    {totalUnreadConvo > 0 && (
                      <span className="ml-2 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                        {totalUnreadConvo}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('notifications')}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === 'notifications'
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
                    }`}
                  >
                    Notifications
                    {unreadCount > 0 && (
                      <span className="ml-2 px-1.5 py-0.5 bg-red-500 text-white text-xs rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>

              <div className="max-h-[500px] overflow-y-auto">
                {activeTab === 'messages' ? (
                  conversations.map(convo => (
                    <button
                      key={convo.id}
                      onClick={() => setSelectedConversation(convo)}
                      className={`w-full p-4 text-left border-b border-slate-700/50 transition-colors ${
                        selectedConversation?.id === convo.id
                          ? 'bg-blue-500/20'
                          : 'hover:bg-slate-700/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center">
                          <User className="w-5 h-5 text-slate-300" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-white font-medium">{convo.recruiter}</span>
                            <span className="text-xs text-slate-400">{convo.timestamp}</span>
                          </div>
                          <p className="text-sm text-slate-400 truncate">{convo.lastMessage}</p>
                        </div>
                        {convo.unread > 0 && (
                          <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center">
                            {convo.unread}
                          </span>
                        )}
                      </div>
                    </button>
                  ))
                ) : (
                  filteredMessages.filter(m => m.type === 'notification').map(msg => (
                    <div
                      key={msg.id}
                      className={`p-4 border-b border-slate-700/50 ${!msg.read ? 'bg-blue-500/10' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-amber-500/20">
                          <Bell className="w-4 h-4 text-amber-400" />
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm ${msg.read ? 'text-slate-300' : 'text-white'}`}>{msg.content}</p>
                          <p className="text-xs text-slate-500 mt-1">{msg.timestamp}</p>
                        </div>
                        {!msg.read && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Main Content - Message View */}
            <div className="lg:col-span-2 bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Conversation Header */}
                  <div className="p-4 border-b border-slate-700/50 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center">
                      <User className="w-5 h-5 text-slate-300" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{selectedConversation.recruiter}</p>
                      <p className="text-sm text-slate-400">Recruiter</p>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-4 min-h-[300px]">
                    {/* Incoming message */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-slate-300" />
                      </div>
                      <div className="bg-slate-700/50 rounded-lg rounded-tl-none p-3 max-w-[80%]">
                        <p className="text-white text-sm">Hello! Thank you for your application. I wanted to reach out to schedule your interview.</p>
                        <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
                          <Clock className="w-3 h-3" />
                          10:30 AM
                        </div>
                      </div>
                    </div>

                    {/* Outgoing message */}
                    <div className="flex items-start gap-3 flex-row-reverse">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-blue-400" />
                      </div>
                      <div className="bg-blue-500/20 rounded-lg rounded-tr-none p-3 max-w-[80%]">
                        <p className="text-white text-sm">Thank you! I'm very interested. What times are available?</p>
                        <div className="flex items-center gap-1 mt-1 text-xs text-slate-500 justify-end">
                          <CheckCheck className="w-3 h-3 text-blue-400" />
                          10:35 AM
                        </div>
                      </div>
                    </div>

                    {/* Incoming message */}
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-600 flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 text-slate-300" />
                      </div>
                      <div className="bg-slate-700/50 rounded-lg rounded-tl-none p-3 max-w-[80%]">
                        <p className="text-white text-sm">Great news! Your interview is confirmed for January 25th at 2:00 PM. It will be a video interview via our portal.</p>
                        <div className="flex items-center gap-1 mt-1 text-xs text-slate-500">
                          <Clock className="w-3 h-3" />
                          11:00 AM
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t border-slate-700/50">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-center p-8">
                  <div>
                    <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400">Select a conversation to view messages</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
