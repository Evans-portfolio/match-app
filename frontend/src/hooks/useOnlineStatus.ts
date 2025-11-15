import { useState, useEffect } from 'react';
import { useSocket } from './useSocket';
import api from '../services/api';

export function useOnlineStatus(userId: string | undefined): boolean {
  const [isOnline, setIsOnline] = useState(false);
  const socket = useSocket();

  useEffect(() => {
    if (!userId) {
      setIsOnline(false);
      return;
    }

    // Fetch initial online status
    const fetchInitialStatus = async () => {
      try {
        const response = await api.get<{ isOnline: boolean }>(`/users/${userId}/online`);
        setIsOnline(response.data.isOnline);
      } catch (error) {
        console.error('Failed to fetch online status:', error);
        setIsOnline(false);
      }
    };

    fetchInitialStatus();

    // Listen for user status changes
    const cleanup = socket.onUserStatusChanged((data) => {
      if (data.userId === userId) {
        setIsOnline(data.isOnline);
      }
    });

    return cleanup;
  }, [userId, socket]);

  return isOnline;
}
