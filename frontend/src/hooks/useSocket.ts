import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { authService } from '../services/auth.service';
import type { SocketMessage, SocketNotification, TypingEvent, UserStatusEvent } from '../types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const token = authService.getToken();
    if (!token) return;

    // Connect to socket
    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const joinChat = (chatId: string) => {
    socketRef.current?.emit('join_chat', chatId);
  };

  const leaveChat = (chatId: string) => {
    socketRef.current?.emit('leave_chat', chatId);
  };

  const sendMessage = (chatId: string, content: string) => {
    socketRef.current?.emit('send_message', { chatId, content });
  };

  const startTyping = (chatId: string) => {
    socketRef.current?.emit('typing_start', chatId);
  };

  const stopTyping = (chatId: string) => {
    socketRef.current?.emit('typing_stop', chatId);
  };

  const onNewMessage = (callback: (data: SocketMessage) => void) => {
    socketRef.current?.on('new_message', callback);
    return () => {
      socketRef.current?.off('new_message', callback);
    };
  };

  const onMessageNotification = (callback: (data: SocketNotification) => void) => {
    socketRef.current?.on('new_message_notification', callback);
    return () => {
      socketRef.current?.off('new_message_notification', callback);
    };
  };

  const onUserTyping = (callback: (data: TypingEvent) => void) => {
    socketRef.current?.on('user_typing', callback);
    return () => {
      socketRef.current?.off('user_typing', callback);
    };
  };

  const onUserStoppedTyping = (callback: (data: TypingEvent) => void) => {
    socketRef.current?.on('user_stopped_typing', callback);
    return () => {
      socketRef.current?.off('user_stopped_typing', callback);
    };
  };

  const onUserStatusChanged = (callback: (data: UserStatusEvent) => void) => {
    socketRef.current?.on('user_status_changed', callback);
    return () => {
      socketRef.current?.off('user_status_changed', callback);
    };
  };

  return {
    isConnected,
    joinChat,
    leaveChat,
    sendMessage,
    startTyping,
    stopTyping,
    onNewMessage,
    onMessageNotification,
    onUserTyping,
    onUserStoppedTyping,
    onUserStatusChanged,
  };
}
