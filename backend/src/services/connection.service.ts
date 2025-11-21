import prisma from '../config/db';
import socketService from './socket.service';

export class ConnectionService {
  /**
   * Send a connection request
   * Creates a new connection with PENDING status
   */
  async sendConnectionRequest(requesterId: string, receiverId: string): Promise<void> {
    // Validate receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      throw new Error('User not found');
    }

    if (requesterId === receiverId) {
      throw new Error('Cannot send connection request to yourself');
    }

    // Check if connection already exists (in either direction)
    const existingConnection = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId, receiverId },
          { requesterId: receiverId, receiverId: requesterId },
        ],
      },
    });

    if (existingConnection) {
      if (existingConnection.status === 'PENDING') {
        throw new Error('Connection request already pending');
      }
      if (existingConnection.status === 'ACCEPTED') {
        throw new Error('Already connected');
      }
      if (existingConnection.status === 'REJECTED') {
        throw new Error('Connection request was rejected');
      }
    }

    // Create new connection request
    await prisma.connection.create({
      data: {
        requesterId,
        receiverId,
        status: 'PENDING',
      },
    });

    // Emit socket event to receiver
    socketService.emitToUser(receiverId, 'new_connection_request', {
      requesterId,
    });
  }

  /**
   * Get incoming connection requests (where user is receiver)
   * Returns array of objects with user IDs who sent requests
   */
  async getIncomingRequests(userId: string): Promise<Array<{ id: string }>> {
    const connections = await prisma.connection.findMany({
      where: {
        receiverId: userId,
        status: 'PENDING',
      },
      select: { requesterId: true },
    });

    return connections.map((c) => ({ id: c.requesterId }));
  }

  /**
   * Get outgoing connection requests (where user is requester)
   * Returns array of objects with user IDs to whom requests were sent
   */
  async getOutgoingRequests(userId: string): Promise<Array<{ id: string }>> {
    const connections = await prisma.connection.findMany({
      where: {
        requesterId: userId,
        status: 'PENDING',
      },
      select: { receiverId: true },
    });

    return connections.map((c) => ({ id: c.receiverId }));
  }

  /**
   * Accept a connection request
   * Updates status from PENDING to ACCEPTED
   */
  async acceptRequest(userId: string, requesterId: string): Promise<void> {
    const connection = await prisma.connection.findFirst({
      where: {
        requesterId,
        receiverId: userId,
      },
    });

    if (!connection) {
      throw new Error('Connection request not found');
    }

    if (connection.status !== 'PENDING') {
      throw new Error('Connection request is not pending');
    }

    await prisma.connection.update({
      where: {
        id: connection.id,
      },
      data: { status: 'ACCEPTED' },
    });

    // Emit socket event to requester
    socketService.emitToUser(requesterId, 'connection_accepted', {
      acceptedBy: userId,
    });
  }

  /**
   * Reject a connection request
   * Updates status from PENDING to REJECTED
   */
  async rejectRequest(userId: string, requesterId: string): Promise<void> {
    const connection = await prisma.connection.findFirst({
      where: {
        requesterId,
        receiverId: userId,
      },
    });

    if (!connection) {
      throw new Error('Connection request not found');
    }

    if (connection.status !== 'PENDING') {
      throw new Error('Connection request is not pending');
    }

    await prisma.connection.update({
      where: {
        id: connection.id,
      },
      data: { status: 'REJECTED' },
    });

    // Emit socket event to requester
    socketService.emitToUser(requesterId, 'connection_rejected', {
      rejectedBy: userId,
    });
  }

  /**
   * Get all accepted connections for a user
   * Returns array of objects with only ID (Requirement #34: containing only the id)
   */
  async getConnections(userId: string): Promise<Array<{ id: string }>> {
    const connections = await prisma.connection.findMany({
      where: {
        OR: [
          { requesterId: userId, status: 'ACCEPTED' },
          { receiverId: userId, status: 'ACCEPTED' },
        ],
      },
      select: { requesterId: true, receiverId: true },
    });

    // Extract the other user's ID and return as objects with only id (Requirement #34)
    return connections.map((c) => ({
      id: c.requesterId === userId ? c.receiverId : c.requesterId
    }));
  }

  /**
   * Disconnect from a user
   * Deletes the connection record
   */
  async disconnect(userId: string, otherUserId: string): Promise<void> {
    // Find connection in either direction
    const connection = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId: userId, receiverId: otherUserId },
          { requesterId: otherUserId, receiverId: userId },
        ],
        status: 'ACCEPTED',
      },
    });

    if (!connection) {
      throw new Error('Connection not found');
    }

    // Delete the connection
    await prisma.connection.delete({
      where: { id: connection.id },
    });

    // Emit socket event to the other user
    socketService.emitToUser(otherUserId, 'user_disconnected', {
      userId,
    });
  }

  /**
   * Check if two users are connected
   * Returns true if they have an ACCEPTED connection
   */
  async areConnected(userId1: string, userId2: string): Promise<boolean> {
    const connection = await prisma.connection.findFirst({
      where: {
        OR: [
          { requesterId: userId1, receiverId: userId2, status: 'ACCEPTED' },
          { requesterId: userId2, receiverId: userId1, status: 'ACCEPTED' },
        ],
      },
    });

    return !!connection;
  }

  /**
   * Check if there's a pending connection request between two users
   * Returns 'sent' if user1 sent to user2, 'received' if user2 sent to user1, or null
   */
  async hasConnectionRequest(
    userId1: string,
    userId2: string
  ): Promise<'sent' | 'received' | null> {
    const sentRequest = await prisma.connection.findFirst({
      where: {
        requesterId: userId1,
        receiverId: userId2,
        status: 'PENDING',
      },
    });

    if (sentRequest) {
      return 'sent';
    }

    const receivedRequest = await prisma.connection.findFirst({
      where: {
        requesterId: userId2,
        receiverId: userId1,
        status: 'PENDING',
      },
    });

    if (receivedRequest) {
      return 'received';
    }

    return null;
  }

  /**
   * Get connection count for a user
   */
  async getConnectionCount(userId: string): Promise<number> {
    const count = await prisma.connection.count({
      where: {
        OR: [
          { requesterId: userId, status: 'ACCEPTED' },
          { receiverId: userId, status: 'ACCEPTED' },
        ],
      },
    });

    return count;
  }
}

export default new ConnectionService();
