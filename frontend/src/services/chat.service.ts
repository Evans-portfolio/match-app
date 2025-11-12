import { api } from './api';
import type { Chat, Message } from '../types';

export interface SendMessageRequest {
  chatId: string;
  content: string;
}

export interface MessagesResponse {
  messages: Message[];
  total: number;
  hasMore: boolean;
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

  // Get messages
  async getMessages(chatId: string, page: number = 1, limit: number = 50): Promise<MessagesResponse> {
    const response = await api.get<MessagesResponse>(`/chats/${chatId}/messages`, {
      params: { page, limit },
    });
    return response.data;
  },

  // Mark messages as read
  async markAsRead(chatId: string): Promise<void> {
    await api.put(`/chats/${chatId}/read`);
  },
};
