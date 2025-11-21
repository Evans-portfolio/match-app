import { useState, useEffect } from 'react';
import { useSocketContext } from '../contexts/SocketContext';
import { chatService } from '../services/chat.service';

export const useChat = () => {
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  const { socket } = useSocketContext();

  // Load initial unread state when component mounts
  useEffect(() => {
    const loadUnreadCount = async () => {
      try {
        const count = await chatService.getUnreadCount();
        setHasUnreadMessages(count > 0);
      } catch (error) {
        console.error('Failed to load unread count:', error);
      }
    };

    loadUnreadCount();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = () => {
      setHasUnreadMessages(true);
    };

    const handleMessageRead = () => {
      setHasUnreadMessages(false);
    };

    socket.on('new_message_notification', handleNewMessage);
    socket.on('messages_read', handleMessageRead);

    return () => {
      socket.off('new_message_notification', handleNewMessage);
      socket.off('messages_read', handleMessageRead);
    };
  }, [socket]);

  return {
    hasUnreadMessages,
    markAsRead: () => setHasUnreadMessages(false)
  };
};
