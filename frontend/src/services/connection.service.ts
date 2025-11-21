import { api } from './api';
import { userService } from './user.service';
import type { Connection, User } from '../types';

export interface ConnectionRequest extends Connection {
  sender?: User;
  receiver?: User;
}

export interface ConnectionsResponse {
  connections: ConnectionRequest[];
  total: number;
}

export const connectionService = {
  // Send connection request
  async sendRequest(receiverId: string): Promise<Connection> {
    const response = await api.post<Connection>(`/connections/request/${receiverId}`);
    return response.data;
  },

  // Get incoming requests
  async getIncomingRequests(): Promise<ConnectionsResponse> {
    const response = await api.get<{ requests: Array<{ id: string }>; count: number }>('/connections/requests/incoming');
    
    // Fetch user data for each request ID
    const requestsWithData = await Promise.all(
      response.data.requests.map(async (req) => {
        const userId = req.id;
        try {
          const [user, profile] = await Promise.all([
            userService.getUser(userId),
            userService.getUserProfile(userId),
          ]);

          return {
            id: userId,
            requesterId: userId,
            receiverId: '', // Current user
            status: 'PENDING' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            sender: {
              ...user,
              profile,
            },
          };
        } catch (error) {
          console.error(`Failed to fetch data for request ${userId}:`, error);
          return null;
        }
      })
    );

    return {
      connections: requestsWithData.filter(Boolean) as ConnectionRequest[],
      total: response.data.count,
    };
  },

  // Get outgoing requests
  async getOutgoingRequests(): Promise<ConnectionsResponse> {
    const response = await api.get<{ requests: Array<{ id: string }>; count: number }>('/connections/requests/outgoing');
    
    // Fetch user data for each request ID
    const requestsWithData = await Promise.all(
      response.data.requests.map(async (req) => {
        const userId = req.id;
        try {
          const [user, profile] = await Promise.all([
            userService.getUser(userId),
            userService.getUserProfile(userId),
          ]);

          return {
            id: userId,
            requesterId: '', // Current user
            receiverId: userId,
            status: 'PENDING' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            receiver: {
              ...user,
              profile,
            },
          };
        } catch (error) {
          console.error(`Failed to fetch data for request ${userId}:`, error);
          return null;
        }
      })
    );

    return {
      connections: requestsWithData.filter(Boolean) as ConnectionRequest[],
      total: response.data.count,
    };
  },

  // Accept request
  async acceptRequest(requesterId: string): Promise<void> {
    await api.put(`/connections/requests/${requesterId}/accept`);
  },

  // Reject request
  async rejectRequest(requesterId: string): Promise<void> {
    await api.put(`/connections/requests/${requesterId}/reject`);
  },

  // Get all connections (Requirement #34: returns only IDs)
  async getConnections(): Promise<ConnectionsResponse> {
    // Get list of connection IDs (API returns array of objects with id per Requirement #34)
    const connectionIds = await api.get<Array<{ id: string }>>('/connections');
    
    // Fetch user data for each connection ID
    const connectionsWithData = await Promise.all(
      connectionIds.data.map(async (conn) => {
        const userId = conn.id;
        try {
          const [user, profile, bio] = await Promise.all([
            userService.getUser(userId),
            userService.getUserProfile(userId),
            userService.getUserBio(userId),
          ]);

          return {
            id: userId,
            requesterId: userId,
            receiverId: '', // Not used for accepted connections
            status: 'ACCEPTED' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            receiver: {
              ...user,
              profile,
              bio,
            },
          };
        } catch (error) {
          console.error(`Failed to fetch data for connection ${userId}:`, error);
          return null;
        }
      })
    );

    return {
      connections: connectionsWithData.filter(Boolean) as ConnectionRequest[],
      total: connectionIds.data.length,
    };
  },

  // Disconnect
  async disconnect(userId: string): Promise<void> {
    await api.delete(`/connections/${userId}`);
  },
};
