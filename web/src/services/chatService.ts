import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { db } from './firebase';
import { ChatMessage, ChatConversation, MessageType, MessageStatus } from '../../../shared/types/chat';

const CHAT_CONVERSATIONS_KEY = 'labour_bazar_conversations';
const CHAT_MESSAGES_KEY = 'labour_bazar_chat_messages';

const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'conv_amit_rajesh',
    jobId: 'job_faridabad_01',
    participants: ['usr_customer_amit', 'wkr_rajesh_mason'],
    customerDetails: {
      id: 'usr_customer_amit',
      name: 'Amit Gupta (अमित गुप्ता)',
      phone: '+919811002233',
      role: 'CUSTOMER'
    },
    workerDetails: {
      id: 'wkr_rajesh_mason',
      name: 'Rajesh Mistri (राजेश मिस्त्री)',
      phone: '+919876543210',
      role: 'Senior Mason / Raj Mistri',
      verified: true
    },
    lastMessageText: 'नमस्ते अमित जी, मैं कल सुबह 9 बजे साइट लेआउट और मचान का काम शुरू कर दूंगा।',
    lastMessageTime: '2026-03-03T16:30:00Z',
    unreadCountCustomer: 0,
    unreadCountWorker: 0,
    updatedAt: '2026-03-03T16:30:00Z'
  },
  {
    id: 'conv_amit_sharma',
    jobId: 'job_faridabad_01',
    participants: ['usr_customer_amit', 'wkr_sharma_contractor'],
    customerDetails: {
      id: 'usr_customer_amit',
      name: 'Amit Gupta (अमित गुप्ता)',
      phone: '+919811002233',
      role: 'CUSTOMER'
    },
    workerDetails: {
      id: 'wkr_sharma_contractor',
      name: 'Sharma Builders (शर्मा ठेकेदार)',
      phone: '+919812345678',
      role: 'Turnkey Contractor',
      verified: true
    },
    lastMessageText: 'Sir, our laser level tools and mortar mixer are deployed in Sector 15.',
    lastMessageTime: '2026-03-03T14:15:00Z',
    unreadCountCustomer: 1,
    unreadCountWorker: 0,
    updatedAt: '2026-03-03T14:15:00Z'
  }
];

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  conv_amit_rajesh: [
    {
      id: 'msg_001',
      conversationId: 'conv_amit_rajesh',
      senderId: 'usr_customer_amit',
      senderName: 'Amit Gupta',
      senderRole: 'CUSTOMER',
      recipientId: 'wkr_rajesh_mason',
      text: 'नमस्ते राजेश जी, मैंने आपका कोटेशन स्वीकार कर लिया है। साइट सेक्टर 15, पॉकेट बी में है।',
      mediaType: 'TEXT',
      status: 'READ',
      createdAt: '2026-03-03T15:00:00Z'
    },
    {
      id: 'msg_002',
      conversationId: 'conv_amit_rajesh',
      senderId: 'wkr_rajesh_mason',
      senderName: 'Rajesh Mistri',
      senderRole: 'MASON',
      recipientId: 'usr_customer_amit',
      text: 'धन्यवाद अमित जी। क्या रेत और 53 ग्रेड सीमेंट साइट पर पहुंच गया है?',
      mediaType: 'TEXT',
      status: 'READ',
      createdAt: '2026-03-03T15:15:00Z'
    },
    {
      id: 'msg_003',
      conversationId: 'conv_amit_rajesh',
      senderId: 'usr_customer_amit',
      senderName: 'Amit Gupta',
      senderRole: 'CUSTOMER',
      recipientId: 'wkr_rajesh_mason',
      text: 'हाँ, अल्ट्राटेक सीमेंट के 50 बैग और 200 CFT बदरपुर रेत आज अनलोड हो चुके हैं।',
      mediaType: 'TEXT',
      status: 'READ',
      createdAt: '2026-03-03T15:30:00Z'
    },
    {
      id: 'msg_004',
      conversationId: 'conv_amit_rajesh',
      senderId: 'wkr_rajesh_mason',
      senderName: 'Rajesh Mistri',
      senderRole: 'MASON',
      recipientId: 'usr_customer_amit',
      text: 'नमस्ते अमित जी, मैं कल सुबह 9 बजे साइट लेआउट और मचान का काम शुरू कर दूंगा।',
      mediaType: 'TEXT',
      status: 'READ',
      createdAt: '2026-03-03T16:30:00Z'
    }
  ],
  conv_amit_sharma: [
    {
      id: 'msg_101',
      conversationId: 'conv_amit_sharma',
      senderId: 'wkr_sharma_contractor',
      senderName: 'Sharma Builders',
      senderRole: 'CONTRACTOR',
      recipientId: 'usr_customer_amit',
      text: 'Sir, our laser level tools and mortar mixer are deployed in Sector 15.',
      mediaType: 'TEXT',
      status: 'DELIVERED',
      createdAt: '2026-03-03T14:15:00Z'
    }
  ]
};

class ChatService {
  private conversations: ChatConversation[] = [];
  private messages: Record<string, ChatMessage[]> = {};
  private listeners: (() => void)[] = [];
  private activeConvListeners: Record<string, () => void> = {};

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const storedConv = localStorage.getItem(CHAT_CONVERSATIONS_KEY);
        const storedMsgs = localStorage.getItem(CHAT_MESSAGES_KEY);
        this.conversations = storedConv ? JSON.parse(storedConv) : [...INITIAL_CONVERSATIONS];
        this.messages = storedMsgs ? JSON.parse(storedMsgs) : { ...INITIAL_MESSAGES };
      } else {
        this.conversations = [...INITIAL_CONVERSATIONS];
        this.messages = { ...INITIAL_MESSAGES };
      }
    } catch (e) {
      this.conversations = [...INITIAL_CONVERSATIONS];
      this.messages = { ...INITIAL_MESSAGES };
    }
  }

  private saveState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(CHAT_CONVERSATIONS_KEY, JSON.stringify(this.conversations));
        localStorage.setItem(CHAT_MESSAGES_KEY, JSON.stringify(this.messages));
      }
      this.notifyListeners();
    } catch (e) {
      this.notifyListeners();
    }
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  /**
   * Listen to real-time messages in Firestore for a conversation
   */
  public listenToConversation(convId: string) {
    if (this.activeConvListeners[convId]) return;

    try {
      const msgRef = collection(db, 'chat_conversations', convId, 'messages');
      const unsub = onSnapshot(
        msgRef,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: ChatMessage[] = [];
            snapshot.forEach((snap) => list.push(snap.data() as ChatMessage));
            list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
            this.messages[convId] = list;
            this.saveState();
          }
        },
        (err) => console.warn(`[ChatService] Firestore listener for ${convId} fallback:`, err)
      );

      this.activeConvListeners[convId] = unsub;
    } catch (e) {
      console.warn(`[ChatService] Failed to listen to ${convId} in Firestore:`, e);
    }
  }

  public getConversationsForUser(userId: string): ChatConversation[] {
    return this.conversations.filter((c) => c.participants.includes(userId));
  }

  public getConversationById(id: string): ChatConversation | undefined {
    return this.conversations.find((c) => c.id === id);
  }

  public getMessagesForConversation(convId: string): ChatMessage[] {
    this.listenToConversation(convId);
    return this.messages[convId] || [];
  }

  public sendMessage(
    convId: string,
    senderId: string,
    senderName: string,
    senderRole: string,
    recipientId: string,
    text: string,
    mediaType: MessageType = 'TEXT',
    mediaUrl?: string
  ): ChatMessage {
    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      conversationId: convId,
      senderId,
      senderName,
      senderRole,
      recipientId,
      text,
      mediaType,
      mediaUrl,
      status: 'DELIVERED',
      createdAt: new Date().toISOString()
    };

    if (!this.messages[convId]) {
      this.messages[convId] = [];
    }
    this.messages[convId].push(newMessage);

    // Update conversation last message
    const conv = this.conversations.find((c) => c.id === convId);
    if (conv) {
      conv.lastMessageText = text;
      conv.lastMessageTime = newMessage.createdAt;
      conv.updatedAt = newMessage.createdAt;
      if (senderId === conv.customerDetails.id) {
        conv.unreadCountWorker += 1;
      } else {
        conv.unreadCountCustomer += 1;
      }
    }

    this.saveState();

    // Firestore async persist in background (non-blocking)
    try {
      const firestoreMsg: any = {
        id: newMessage.id,
        conversationId: newMessage.conversationId,
        senderId: newMessage.senderId,
        senderName: newMessage.senderName,
        senderRole: newMessage.senderRole,
        recipientId: newMessage.recipientId,
        text: newMessage.text,
        mediaType: newMessage.mediaType,
        status: newMessage.status,
        createdAt: newMessage.createdAt
      };
      if (newMessage.mediaUrl) {
        firestoreMsg.mediaUrl = newMessage.mediaUrl;
      }

      const msgRef = doc(db, 'chat_conversations', convId, 'messages', newMessage.id);
      setDoc(msgRef, firestoreMsg).catch(() => {});

      if (conv) {
        const convRef = doc(db, 'chat_conversations', convId);
        setDoc(convRef, conv, { merge: true }).catch(() => {});
      }
    } catch (err) {
      // ignore
    }

    return newMessage;
  }

  public async markAsRead(convId: string, userId: string): Promise<void> {
    const conv = this.conversations.find((c) => c.id === convId);
    if (conv) {
      if (userId === conv.customerDetails.id) {
        conv.unreadCountCustomer = 0;
      } else {
        conv.unreadCountWorker = 0;
      }
    }

    if (this.messages[convId]) {
      this.messages[convId].forEach((msg) => {
        if (msg.recipientId === userId) {
          msg.status = 'READ';
        }
      });
    }

    this.saveState();

    try {
      if (conv) {
        const convRef = doc(db, 'chat_conversations', convId);
        await updateDoc(convRef, {
          unreadCountCustomer: conv.unreadCountCustomer,
          unreadCountWorker: conv.unreadCountWorker
        });
      }
    } catch (e) {
      // ignore
    }
  }
}

export const chatService = new ChatService();
