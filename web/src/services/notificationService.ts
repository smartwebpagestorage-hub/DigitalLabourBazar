import { NotificationItem, NotificationType } from '../../../shared/types/chat';

const NOTIFICATIONS_STORAGE_KEY = 'smart_kaam_notifications';

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_001',
    recipientId: 'usr_customer_amit',
    title: 'New Bid Received for Boundary Wall Construction',
    titleHi: 'बाउंड्री वॉल कार्य हेतु नया आवेदन प्राप्त हुआ',
    body: 'Rajesh Mistri placed a bid of ₹900/day for 12 days in Sector 15.',
    bodyHi: 'राजेश मिस्त्री ने सेक्टर 15 के लिए ₹900/दिन की दर से बोली लगाई है।',
    type: 'NEW_BID',
    referenceId: 'job_faridabad_01',
    read: false,
    createdAt: '2026-03-03T10:30:00Z'
  },
  {
    id: 'notif_002',
    recipientId: 'usr_customer_amit',
    title: 'Milestone 1 Completed & Verified',
    titleHi: 'स्टेज 1 कार्य पूर्ण व सत्यापित',
    body: 'Foundation excavation & lean concrete bed has been verified. Direct payment of ₹5,000 recorded.',
    bodyHi: 'नींव खुदाई व कंक्रीट बेड सत्यापित हो गया। ₹5,000 का सीधा भुगतान दर्ज किया गया।',
    type: 'MILESTONE_COMPLETED',
    referenceId: 'agr_faridabad_01',
    read: true,
    createdAt: '2026-03-07T18:30:00Z'
  }
];

class NotificationService {
  private notifications: NotificationItem[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.loadState();
  }

  private loadState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
        this.notifications = stored ? JSON.parse(stored) : [...INITIAL_NOTIFICATIONS];
      } else {
        this.notifications = [...INITIAL_NOTIFICATIONS];
      }
    } catch (e) {
      this.notifications = [...INITIAL_NOTIFICATIONS];
    }
  }

  private saveState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(this.notifications));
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

  public getNotificationsForUser(userId: string): NotificationItem[] {
    return this.notifications.filter((n) => n.recipientId === userId);
  }

  public getUnreadCount(userId: string): number {
    return this.notifications.filter((n) => n.recipientId === userId && !n.read).length;
  }

  public markAsRead(id: string) {
    const notif = this.notifications.find((n) => n.id === id);
    if (notif) {
      notif.read = true;
      this.saveState();
    }
  }

  public markAllAsRead(userId: string) {
    this.notifications.forEach((n) => {
      if (n.recipientId === userId) n.read = true;
    });
    this.saveState();
  }

  public addNotification(
    recipientId: string,
    title: string,
    titleHi: string,
    body: string,
    bodyHi: string,
    type: NotificationType,
    referenceId?: string
  ): NotificationItem {
    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      recipientId,
      title,
      titleHi,
      body,
      bodyHi,
      type,
      referenceId,
      read: false,
      createdAt: new Date().toISOString()
    };

    this.notifications.unshift(newNotif);
    this.saveState();
    return newNotif;
  }
}

export const notificationService = new NotificationService();

