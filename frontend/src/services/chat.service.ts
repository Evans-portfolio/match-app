import { api } from './api';
import type { Chat, Message } from '../types';

export interface SendMessageRequest {
  chatId: string;
  content: string;
}

export interface MessagesResponse {
  messages: Message[];
  count: number;
  hasMore: boolean;
  cursor: string | null; // ID of oldest message for pagination
}

export interface ChatsResponse {
  chats: string[]; // Backend returns array of chat IDs per requirement #34
  count: number;
}

export const chatService = {
  // Get or create chat with user
  async getOrCreateChat(userId: string): Promise<Chat> {
    const response = await api.get<{ chatId: string }>(`/chats/with/${userId}`);
    // Backend returns { chatId }, but we need to return a Chat object with id
    return { id: response.data.chatId } as Chat;
  },

  // Get all chats
  async getChats(): Promise<ChatsResponse> {
    const response = await api.get<ChatsResponse>('/chats');
    return response.data;
  },

  // Get chat details
  async getChatDetails(chatId: string): Promise<Chat> {
    const response = await api.get<Chat>(`/chats/${chatId}/details`);
    return response.data;
  },

  // Send message
  async sendMessage(data: SendMessageRequest): Promise<Message> {
    const response = await api.post<Message>(`/chats/${data.chatId}/messages`, { 
      content: data.content 
    });
    return response.data;
  },

  // Get messages (cursor-based pagination)
  async getMessages(chatId: string, before?: string, limit: number = 10): Promise<MessagesResponse> {
    const response = await api.get<MessagesResponse>(`/chats/${chatId}/messages`, {
      params: { before, limit },
    });
    return response.data;
  },

  // Mark messages as read
  async markAsRead(chatId: string): Promise<{ count: number; totalUnread: number }> {
    const response = await api.put<{ count: number; totalUnread: number }>(`/chats/${chatId}/read`);
    return response.data;
  },

  async getUnreadCount(): Promise<number> {
    const response = await api.get<{ count: number }>('/chats/unread/count');
    return response.data.count;
  },
};
