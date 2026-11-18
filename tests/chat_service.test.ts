import { describe, it, expect } from 'vitest';
import { chatService } from '../web/src/services/chatService';

describe('SMART KAAM - In-App Chat & Messaging Service (Phase 5)', () => {
  it('retrieves conversations for the active user in Faridabad', () => {
    const convs = chatService.getConversationsForUser('usr_customer_amit');
    expect(convs.length).toBeGreaterThanOrEqual(1);

    const first = convs[0];
    expect(first.customerDetails.id).toBe('usr_customer_amit');
    expect(first.workerDetails.name).toContain('Rajesh');
    expect(first.lastMessageText).toBeDefined();
  });

  it('sends a chat text message and updates conversation timestamp and last message', () => {
    const convs = chatService.getConversationsForUser('usr_customer_amit');
    const targetConv = convs[0];

    const messageText = 'What time will you arrive on site in Sector 15 tomorrow?';
    const sentMsg = chatService.sendMessage(
      targetConv.id,
      'usr_customer_amit',
      'Amit Gupta',
      'CUSTOMER',
      targetConv.workerDetails.id,
      messageText,
      'TEXT'
    );

    expect(sentMsg.id).toBeDefined();
    expect(sentMsg.text).toBe(messageText);
    expect(sentMsg.mediaType).toBe('TEXT');
    expect(sentMsg.status).toBe('DELIVERED');

    const updatedConv = chatService.getConversationById(targetConv.id);
    expect(updatedConv?.lastMessageText).toBe(messageText);
  });

  it('sends site inspection photo message attachment', () => {
    const convs = chatService.getConversationsForUser('usr_customer_amit');
    const targetConv = convs[0];

    const photoUrl = 'https://images.unsplash.com/photo-1541888946425-d0fbb1861564';
    const sentMsg = chatService.sendMessage(
      targetConv.id,
      targetConv.workerDetails.id,
      targetConv.workerDetails.name,
      targetConv.workerDetails.role,
      'usr_customer_amit',
      'Foundation lean concrete completed today.',
      'IMAGE',
      photoUrl
    );

    expect(sentMsg.mediaType).toBe('IMAGE');
    expect(sentMsg.mediaUrl).toBe(photoUrl);

    const msgs = chatService.getMessagesForConversation(targetConv.id);
    expect(msgs.some((m) => m.id === sentMsg.id)).toBe(true);
  });

  it('updates message read status when markAsRead is called', () => {
    const convs = chatService.getConversationsForUser('usr_customer_amit');
    const targetConv = convs[0];

    chatService.markAsRead(targetConv.id, 'usr_customer_amit');

    const updatedConv = chatService.getConversationById(targetConv.id);
    expect(updatedConv?.unreadCountCustomer).toBe(0);
  });
});

