import { useState, useEffect } from 'react';
import { useSocket } from './useSocket';

export function useOnlineStatus(userId: string | undefined): boolean {
  const [isOnline, setIsOnline] = useState(false);
  const socket = useSocket();

  useEffect(() => {
    if (!userId) {
      setIsOnline(false);
      return;
    }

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
