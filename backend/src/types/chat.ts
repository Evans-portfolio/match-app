// Chat Types
export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: Date;
}

export interface ChatRoom {
  id: string;
  user1Id: string;
  user2Id: string;
  lastMessageAt: Date;
  createdAt: Date;
}

export interface ChatListItem {
  id: string;
  otherUserId: string;
  otherUserName: string;
  otherUserProfilePicture?: string;
  lastMessage?: string;
  lastMessageAt: Date;
  unreadCount: number;
}

export interface SendMessageDTO {
  content: string;
}

export interface MessageResponse {
  id: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: Date;
}