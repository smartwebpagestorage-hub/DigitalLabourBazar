import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  Phone, 
  Paperclip, 
  Image, 
  Check, 
  CheckCheck, 
  ShieldCheck, 
  User, 
  FileText, 
  MapPin, 
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { chatService } from '../../services/chatService';
import { ChatConversation, ChatMessage } from '../../../../shared/types/chat';

interface ChatMessengerProps {
  onOpenAgreement?: (agreementId: string) => void;
}

export const ChatMessenger: React.FC<ChatMessengerProps> = ({ onOpenAgreement }) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const currentUserId = currentUser?.id || 'usr_customer_amit';
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>('conv_amit_rajesh');
  const [inputText, setInputText] = useState<string>('');
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState<boolean>(false);
  const [photoUrlInput, setPhotoUrlInput] = useState<string>('https://images.unsplash.com/photo-1541888946425-d0fbb1861564?auto=format&fit=crop&w=600&q=80');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const refreshData = () => {
      const convs = chatService.getConversationsForUser(currentUserId);
      setConversations(convs);
      if (convs.length > 0 && !convs.some((c) => c.id === activeConvId)) {
        setActiveConvId(convs[0].id);
      }
    };

    refreshData();
    const unsub = chatService.subscribe(refreshData);
    return () => unsub();
  }, [currentUserId]);

  const activeConv = conversations.find((c) => c.id === activeConvId) || conversations[0];
  const messages = activeConv ? chatService.getMessagesForConversation(activeConv.id) : [];

  useEffect(() => {
    if (activeConv) {
      chatService.markAsRead(activeConv.id, currentUserId);
    }
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConvId, messages.length]);

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || !activeConv) return;

    const isCustomer = currentUserId === activeConv.customerDetails.id;
    const recipientId = isCustomer ? activeConv.workerDetails.id : activeConv.customerDetails.id;

    chatService.sendMessage(
      activeConv.id,
      currentUserId,
      currentUser?.fullName || (isCustomer ? 'Customer' : 'Worker'),
      currentUser?.primaryRole || (isCustomer ? 'CUSTOMER' : 'WORKER'),
      recipientId,
      text,
      'TEXT'
    );

    setInputText('');
  };

  const handleSendPhoto = () => {
    if (!activeConv || !photoUrlInput) return;
    const isCustomer = currentUserId === activeConv.customerDetails.id;
    const recipientId = isCustomer ? activeConv.workerDetails.id : activeConv.customerDetails.id;

    chatService.sendMessage(
      activeConv.id,
      currentUserId,
      currentUser?.fullName || (isCustomer ? 'Customer' : 'Worker'),
      currentUser?.primaryRole || (isCustomer ? 'CUSTOMER' : 'WORKER'),
      recipientId,
      'Site Inspection Photo shared for review.',
      'IMAGE',
      photoUrlInput
    );

    setIsPhotoModalOpen(false);
  };

  const quickReplies = language === 'hi' 
    ? [
        'नमस्ते, क्या आप कल सुबह 9 बजे साइट पर आ सकते हैं?',
        'सीमेंट और बदरपुर रेत साइट पर पहुंच गई है।',
        'कृपया आज के काम की फोटो भेजें।',
        'काम का सीधा भुगतान यूपीआई द्वारा कर दिया गया है।'
      ]
    : [
        'Hello, can you visit the site tomorrow at 9 AM?',
        'Raw materials (cement & sand) are unloaded on site.',
        'Please share today\'s work progress photo.',
        'Direct payment sent via UPI.'
      ];

  const otherPerson = activeConv ? (
    currentUserId === activeConv.customerDetails.id ? activeConv.workerDetails : activeConv.customerDetails
  ) : null;

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-5 shadow-lg border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-0.5">
            <MessageSquare className="w-4 h-4" />
            <span>{language === 'hi' ? 'लेबर बाज़ार – रियल-टाइम संदेश व संपर्क' : 'Labour Bazar – Real-Time Chat & Coordination'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            {language === 'hi' ? 'कारीगर व ग्राहक लाइव चैट' : 'Customer & Worker In-App Chat'}
          </h1>
        </div>

        <div className="flex items-center space-x-2 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/30">
          <ShieldCheck className="w-4 h-4" />
          <span>{language === 'hi' ? 'डायरेक्ट बातचीत व कॉल • 0% मध्यस्थ' : 'Direct Call & Chat • 0% Middleman'}</span>
        </div>
      </div>

      {/* Main Chat Layout: 2 Columns */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[600px]">
        {/* Left: Conversation List */}
        <div className="border-r border-slate-200 bg-slate-50/50 flex flex-col">
          <div className="p-4 border-b border-slate-200 bg-white">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-500">
              {language === 'hi' ? 'सक्रिय संवाद (Conversations)' : 'Active Conversations'}
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {conversations.map((conv) => {
              const isCust = currentUserId === conv.customerDetails.id;
              const contact = isCust ? conv.workerDetails : conv.customerDetails;
              const unread = isCust ? conv.unreadCountCustomer : conv.unreadCountWorker;
              const isSelected = conv.id === activeConvId;

              return (
                <div
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`p-4 cursor-pointer transition flex items-start space-x-3 ${
                    isSelected ? 'bg-amber-50/70 border-l-4 border-amber-500' : 'hover:bg-slate-100/70'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-slate-800 text-amber-400 font-bold flex items-center justify-center shrink-0 text-sm">
                    {contact.name.charAt(0)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{contact.name}</h4>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {new Date(conv.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <p className="text-[11px] text-amber-700 font-medium truncate mt-0.5">
                      {contact.role}
                    </p>

                    <p className="text-xs text-slate-500 truncate mt-1">
                      {conv.lastMessageText}
                    </p>
                  </div>

                  {unread > 0 && (
                    <span className="bg-amber-500 text-slate-950 font-bold text-[10px] px-1.5 py-0.5 rounded-full shrink-0">
                      {unread}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Active Chat Window */}
        <div className="md:col-span-2 flex flex-col bg-slate-100/40">
          {activeConv && otherPerson ? (
            <>
              {/* Active Chat Header */}
              <div className="p-3.5 sm:p-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 text-slate-950 font-bold flex items-center justify-center shadow text-sm">
                    {otherPerson.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <h3 className="text-sm font-bold text-slate-900">{otherPerson.name}</h3>
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    </div>
                    <span className="text-xs text-amber-700 font-semibold">{otherPerson.role} • Faridabad</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <a
                    href={`tel:${otherPerson.phone}`}
                    className="flex items-center space-x-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-xl text-xs font-bold transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{language === 'hi' ? 'सीधा कॉल' : 'Direct Call'}</span>
                  </a>

                  {onOpenAgreement && (
                    <button
                      onClick={() => onOpenAgreement('agr_faridabad_01')}
                      className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold transition"
                    >
                      <FileText className="w-3.5 h-3.5 text-slate-500" />
                      <span>{language === 'hi' ? 'एग्रीमेंट देखें' : 'View Agreement'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {messages.map((msg) => {
                  const isMe = msg.senderId === currentUserId;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[78%] rounded-2xl p-3 shadow-sm text-xs ${
                          isMe
                            ? 'bg-amber-500 text-slate-950 rounded-tr-none'
                            : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                        }`}
                      >
                        {msg.mediaType === 'IMAGE' && msg.mediaUrl && (
                          <div className="mb-2 rounded-xl overflow-hidden border border-black/10">
                            <img 
                              src={msg.mediaUrl} 
                              alt="Site attachment" 
                              className="w-full max-h-48 object-cover cursor-pointer hover:scale-105 transition"
                              onClick={() => window.open(msg.mediaUrl, '_blank')}
                            />
                          </div>
                        )}

                        <p className="leading-relaxed">{msg.text}</p>

                        <div className={`mt-1 flex items-center justify-end space-x-1 text-[10px] ${
                          isMe ? 'text-amber-950/70' : 'text-slate-400'
                        }`}>
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {isMe && (
                            msg.status === 'READ' 
                              ? <CheckCheck className="w-3.5 h-3.5 text-blue-900" /> 
                              : <Check className="w-3.5 h-3.5" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompt Chips */}
              <div className="px-4 py-1.5 bg-slate-50 border-t border-slate-200 flex overflow-x-auto gap-1.5 scrollbar-thin">
                {quickReplies.map((reply, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(reply)}
                    className="whitespace-nowrap px-2.5 py-1 bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-900 text-[11px] rounded-full border border-slate-200 transition font-medium"
                  >
                    {reply}
                  </button>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div className="p-3 bg-white border-t border-slate-200 flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setIsPhotoModalOpen(true)}
                  className="p-2 text-slate-500 hover:text-amber-600 hover:bg-slate-100 rounded-xl transition"
                  title="Attach Site Photo"
                >
                  <Image className="w-5 h-5" />
                </button>

                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={language === 'hi' ? 'संदेश लिखें...' : 'Type message in Hindi or English...'}
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />

                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim()}
                  className={`p-2 rounded-xl transition shadow-sm ${
                    inputText.trim()
                      ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
              {language === 'hi' ? 'कोई संवाद चुना नहीं गया' : 'Select a conversation to start chatting'}
            </div>
          )}
        </div>
      </div>

      {/* Share Photo Modal */}
      {isPhotoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 text-xs">
            <h3 className="font-bold text-sm text-slate-900 mb-2">
              {language === 'hi' ? 'साइट निरीक्षण फोटो साझा करें' : 'Attach Site Progress Photo'}
            </h3>
            <p className="text-slate-500 text-[11px] mb-3">
              {language === 'hi' ? 'साइट की कार्य प्रगति या माप की तस्वीर अपलोड करें:' : 'Share site progress, measurement, or material unloading photo:'}
            </p>

            <input
              type="text"
              value={photoUrlInput}
              onChange={(e) => setPhotoUrlInput(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs mb-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Photo URL"
            />

            {photoUrlInput && (
              <img 
                src={photoUrlInput} 
                alt="Preview" 
                className="w-full h-36 object-cover rounded-lg mb-3 border border-slate-200" 
              />
            )}

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setIsPhotoModalOpen(false)}
                className="px-3.5 py-1.5 border border-slate-300 rounded-lg text-slate-700 font-semibold"
              >
                {language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                onClick={handleSendPhoto}
                className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg shadow"
              >
                {language === 'hi' ? 'फोटो भेजें' : 'Send Photo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

