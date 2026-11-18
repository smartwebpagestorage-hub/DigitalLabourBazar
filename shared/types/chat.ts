/**
 * SMART KAAM - Real-Time Chat & Notification Data Models (Section 10)
 */

export type MessageType = 'TEXT' | 'IMAGE' | 'LOCATION' | 'DOCUMENT';
export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ';

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  recipientId: string;
  text: string;
  mediaType: MessageType;
  mediaUrl?: string;
  status: MessageStatus;
  createdAt: string;
}

export interface ChatConversation {
  id: string;
  jobId?: string;
  agreementId?: string;
  participants: string[]; // [customerId, workerId]
  customerDetails: {
    id: string;
    name: string;
    phone: string;
    role: string;
  };
  workerDetails: {
    id: string;
    name: string;
    phone: string;
    role: string;
    verified: boolean;
  };
  lastMessageText: string;
  lastMessageTime: string;
  unreadCountCustomer: number;
  unreadCountWorker: number;
  updatedAt: string;
}

export type NotificationType =
  | 'NEW_BID'
  | 'BID_ACCEPTED'
  | 'NEW_MESSAGE'
  | 'AGREEMENT_READY'
  | 'MILESTONE_COMPLETED'
  | 'PAYMENT_RECORDED';

export interface NotificationItem {
  id: string;
  recipientId: string;
  title: string;
  titleHi: string;
  body: string;
  bodyHi: string;
  type: NotificationType;
  referenceId?: string; // jobId, conversationId, agreementId
  read: boolean;
  createdAt: string;
}

