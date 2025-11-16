import { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';

export const useChat = () => {
  const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = () => {
      setHasUnreadMessages(true);
    };

    const handleMessageRead = () => {
      setHasUnreadMessages(false);
    };

    socket.on('new_message', handleNewMessage);
    socket.on('messages_read', handleMessageRead);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('messages_read', handleMessageRead);
    };
  }, [socket]);

  return {
    hasUnreadMessages,
    markAsRead: () => setHasUnreadMessages(false)
  };
};
