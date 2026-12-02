import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import client from '../api/client';
import wsService from '../api/WebSocketService';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Send, Calendar, DollarSign, User, Image, ArrowLeft, Loader2, Info } from 'lucide-react';
import { resolveImageUrl } from '../api/imageHelper';

const ChatPage = () => {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);

  const messagesEndRef = useRef(null);

  // 1. Load active conversations
  const fetchConversations = async () => {
    try {
      const response = await client.get('/conversations');
      if (response.data && response.data.success) {
        setConversations(response.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // 2. Manage WebSocket connection lifecycle
  useEffect(() => {
    wsService.connect(
      () => {
        setWsConnected(true);
        console.log('Chat WebSocket connected');
      },
      (err) => {
        console.error('Chat WebSocket connection error:', err);
      }
    );

    return () => {
      wsService.disconnect();
    };
  }, []);

  // 3. Load active conversation details and subscribe to topic when ID changes
  useEffect(() => {
    if (!conversationId) {
      setActiveConversation(null);
      setMessages([]);
      return;
    }

    const loadConversationData = async () => {
      setMessagesLoading(true);
      try {
        const [detailsRes, messagesRes] = await Promise.all([
          client.get(`/conversations/${conversationId}`),
          client.get(`/conversations/${conversationId}/messages`)
        ]);

        if (detailsRes.data && detailsRes.data.success) {
          setActiveConversation(detailsRes.data.data);
        }
        if (messagesRes.data && messagesRes.data.success) {
          setMessages(messagesRes.data.data || []);
          // Trigger read receipt on initial load if we loaded unread messages from the other user
          if (wsService.isConnected()) {
            wsService.send('/app/chat.read', { conversationId: parseInt(conversationId) });
          }
        }
      } catch (err) {
        console.error('Failed to load conversation details/messages:', err);
      } finally {
        setMessagesLoading(false);
      }
    };

    loadConversationData();

    // Subscribe to new topic
    const topic = `/topic/chat/${conversationId}`;
    
    // Set a small delay or check if connected to ensure subscription works
    const checkAndSubscribe = () => {
      if (wsService.isConnected()) {
        // Send initial read receipt right after connection is verified
        wsService.send('/app/chat.read', { conversationId: parseInt(conversationId) });

        wsService.subscribe(topic, (event) => {
          if (event.type === 'READ_RECEIPT') {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.senderId === user?.id
                  ? { ...msg, isRead: true, readAt: event.readAt }
                  : msg
              )
            );
            return;
          }

          // Otherwise, it's a new message
          const newMessage = event;
          
          // Send a read receipt back if the message is from the other user and we are currently viewing the chat!
          if (newMessage.senderId !== user?.id) {
            wsService.send('/app/chat.read', { conversationId: parseInt(conversationId) });
            newMessage.isRead = true;
          }

          setMessages((prev) => {
            if (prev.some((m) => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });
        });
      } else {
        setTimeout(checkAndSubscribe, 500);
      }
    };
    
    checkAndSubscribe();

    return () => {
      wsService.unsubscribe(topic);
    };
  }, [conversationId, wsConnected, user]);

  // 4. Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 5. Send message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim() || !conversationId) return;

    const payload = {
      conversationId: parseInt(conversationId),
      content: messageText.trim()
    };

    wsService.send('/app/chat.send', payload);
    setMessageText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 font-sans">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-stitch-sm h-[75vh] flex overflow-hidden">
        
        {/* Conversations Sidebar */}
        <div className={`w-full md:w-80 border-r border-slate-200 flex flex-col ${conversationId ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              Inbox Chat
            </h2>
            {wsConnected ? (
              <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold border border-emerald-100 px-2 py-0.5 rounded-full">
                Connected
              </span>
            ) : (
              <span className="text-[10px] bg-slate-50 text-slate-500 font-bold border border-slate-200 px-2 py-0.5 rounded-full animate-pulse">
                Connecting...
              </span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-6 text-center text-slate-400">
                <p className="text-sm font-semibold">No active conversations found</p>
                <p className="text-xs mt-1">Start chatting with owners on any equipment details page!</p>
              </div>
            ) : (
              conversations.map((conv) => {
                const isActive = conversationId === conv.id.toString();
                return (
                  <div
                    key={conv.id}
                    onClick={() => navigate(`/chat/${conv.id}`)}
                    className={`p-4 transition-all cursor-pointer flex gap-3 hover:bg-slate-50 ${
                      isActive ? 'bg-blue-50/40 border-l-4 border-blue-600 pl-3' : ''
                    }`}
                  >
                    <div className="h-11 w-11 bg-slate-100 rounded-lg border border-slate-100 shrink-0 overflow-hidden flex items-center justify-center">
                      {conv.equipmentImage ? (
                        <img src={resolveImageUrl(conv.equipmentImage, 200)} alt={conv.equipmentTitle} className="h-full w-full object-cover" />
                      ) : (
                        <Image className="h-5 w-5 text-slate-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex justify-between items-baseline">
                        <h4 className="text-xs font-extrabold text-slate-900 truncate leading-tight">
                          {conv.equipmentTitle}
                        </h4>
                        <span className="text-[9px] font-semibold text-slate-400 whitespace-nowrap shrink-0">
                          {conv.lastMessageTime ? new Date(conv.lastMessageTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-bold leading-none truncate">
                        {conv.otherParticipantName}
                      </p>
                      <p className="text-xs text-slate-400 truncate font-semibold leading-relaxed">
                        {conv.lastMessage}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Window Panel */}
        <div className={`flex-1 flex flex-col min-w-0 bg-slate-50 ${!conversationId ? 'hidden md:flex' : 'flex'}`}>
          {conversationId ? (
            <>
              {/* Header */}
              <div className="bg-white px-5 py-4 border-b border-slate-200/60 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <button onClick={() => navigate('/chat')} className="md:hidden text-slate-500 p-1 hover:bg-slate-100 rounded-lg">
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-900 truncate tracking-tight">
                      {activeConversation?.equipmentTitle}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold flex items-center gap-1.5 mt-0.5">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      {user?.id === activeConversation?.ownerId ? 'Renter: ' + activeConversation?.renterName : 'Owner: ' + activeConversation?.ownerName}
                    </p>
                  </div>
                </div>

                {/* Proceed to Booking Button */}
                {activeConversation && user?.id === activeConversation.renterId && (
                  <button
                    onClick={() => navigate(`/equipment/${activeConversation.equipmentId}`)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-md shadow-blue-600/10 hover:shadow-blue-600/20 transition-all cursor-pointer"
                  >
                    Proceed to Booking
                  </button>
                )}
              </div>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messagesLoading ? (
                  <div className="flex justify-center items-center h-full">
                    <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId === user?.id;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm space-y-1.5 ${
                          isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                        }`}>
                          <div className="text-[11px] font-bold leading-none select-none opacity-85">
                            {isMe ? 'You' : msg.senderName}
                          </div>
                          <p className="text-xs font-semibold leading-relaxed whitespace-pre-wrap">
                            {msg.content}
                          </p>
                          <span className={`text-[9px] font-bold block select-none text-right flex items-center justify-end gap-1 ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                            {new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            {isMe && (
                              <span className={`text-[11px] font-extrabold ${msg.isRead ? 'text-emerald-300' : 'text-blue-300'}`} title={msg.isRead ? `Read at ${msg.readAt}` : 'Sent'}>
                                {msg.isRead ? '✓✓' : '✓'}
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Box */}
              <form onSubmit={handleSendMessage} className="bg-white p-4 border-t border-slate-200 flex gap-2">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type your negotiation message here..."
                  className="flex-1 border border-slate-200 rounded-xl px-4 py-2 text-xs font-medium focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          ) : (
            /* Empty State Placeholder */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50">
              <div className="bg-white p-4 rounded-full border border-slate-200 shadow-stitch-sm mb-4">
                <MessageSquare className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-base font-extrabold text-slate-800">Your Negotiation Workspace</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm font-semibold leading-relaxed">
                Select a chat conversation from the sidebar to coordinate pricing, handoff logistics, or duration modifications with renters and owners.
              </p>
              <div className="mt-6 flex items-center gap-2 bg-blue-50/50 border border-blue-100/50 rounded-xl px-4 py-2.5 max-w-xs text-left">
                <Info className="h-4 w-4 text-blue-600 shrink-0" />
                <p className="text-[10px] text-blue-700 font-bold leading-normal">
                  All messages are encrypted and persisted. Negotiations must occur here prior to booking requests.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ChatPage;
