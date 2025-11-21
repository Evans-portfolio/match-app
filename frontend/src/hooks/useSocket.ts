import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { authService } from '../services/auth.service';
import type { SocketMessage, SocketNotification, TypingEvent, UserStatusEvent } from '../types';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

// Global singleton socket instance shared across all components
let globalSocket: Socket | null = null;
const connectionListeners: Set<(connected: boolean) => void> = new Set();

export function useSocket() {
  const [isConnected, setIsConnected] = useState(globalSocket?.connected || false);
  const socketRef = useRef<Socket | null>(globalSocket);

  useEffect(() => {
    const token = authService.getToken();
    if (!token) return;

    // Use existing global socket or create new one
    if (globalSocket) {
      socketRef.current = globalSocket;
      setIsConnected(globalSocket.connected);
    } else {
      // Connect to socket
      const socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
      });

      globalSocket = socket;
        globalSocket = socket;
      socketRef.current = socket;

      socket.on('connect', () => {
        connectionListeners.forEach(listener => listener(true));
      });

      socket.on('disconnect', () => {
        connectionListeners.forEach(listener => listener(false));
      });

      socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        connectionListeners.forEach(listener => listener(false));
      });
    }

    // Add this component's connection listener
    const listener = (connected: boolean) => setIsConnected(connected);
    connectionListeners.add(listener);

    return () => {
      // Remove listener on cleanup, but DON'T disconnect the global socket
      connectionListeners.delete(listener);
    };
  }, []);

  const joinChat = (chatId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('join_chat', chatId);
    } else {
      // Wait for connection and retry
      const waitForConnection = () => {
        if (socketRef.current?.connected) {
          console.log('✅ [Frontend] Socket connected, now emitting join_chat');
          socketRef.current.emit('join_chat', chatId);
          console.log('📤 [Frontend] join_chat event emitted to server (after wait)');
        } else {
          setTimeout(waitForConnection, 100);
        }
      };
      waitForConnection();
    }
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

  const onError = (callback: (data: { message: string }) => void) => {
    socketRef.current?.on('error', callback);
    return () => {
      socketRef.current?.off('error', callback);
    };
  };

  const onUserDisconnected = (callback: (data: { userId: string }) => void) => {
    socketRef.current?.on('user_disconnected', callback);
    return () => {
      socketRef.current?.off('user_disconnected', callback);
    };
  };

  const onNewConnectionRequest = (callback: (data: { requesterId: string }) => void) => {
    socketRef.current?.on('new_connection_request', callback);
    return () => {
      socketRef.current?.off('new_connection_request', callback);
    };
  };

  const onConnectionAccepted = (callback: (data: { acceptedBy: string }) => void) => {
    socketRef.current?.on('connection_accepted', callback);
    return () => {
      socketRef.current?.off('connection_accepted', callback);
    };
  };

  const onConnectionRejected = (callback: (data: { rejectedBy: string }) => void) => {
    socketRef.current?.on('connection_rejected', callback);
    return () => {
      socketRef.current?.off('connection_rejected', callback);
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
    onError,
    onUserDisconnected,
    onNewConnectionRequest,
    onConnectionAccepted,
    onConnectionRejected,
  };
}
