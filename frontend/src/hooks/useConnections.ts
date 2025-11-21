import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSocketContext } from '../contexts/SocketContext';
import { connectionService } from '../services/connection.service';

export const useConnections = () => {
  const [triggerRefetch, setTriggerRefetch] = useState(0);
  const { socket } = useSocketContext();

  // Query incoming requests
  const { data: incomingData } = useQuery({
    queryKey: ['connections', 'incoming', triggerRefetch],
    queryFn: () => connectionService.getIncomingRequests(),
    staleTime: 0,
  });

  // Calculate if there are new requests based on actual data
  const hasNewRequests = (incomingData?.connections.length ?? 0) > 0;

  useEffect(() => {
    if (!socket) return;

    const handleNewRequest = () => {
      // Trigger refetch when new request arrives
      setTriggerRefetch(prev => prev + 1);
    };

    const handleRequestProcessed = () => {
      // Trigger refetch when request is accepted/rejected
      setTriggerRefetch(prev => prev + 1);
    };

    socket.on('new_connection_request', handleNewRequest);
    socket.on('connection_accepted', handleRequestProcessed);
    socket.on('connection_rejected', handleRequestProcessed);

    return () => {
      socket.off('new_connection_request', handleNewRequest);
      socket.off('connection_accepted', handleRequestProcessed);
      socket.off('connection_rejected', handleRequestProcessed);
    };
  }, [socket]);

  return {
    hasNewRequests,
  };
};
