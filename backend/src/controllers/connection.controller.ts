import { Request, Response, NextFunction } from 'express';
import connectionService from '../services/connection.service';

export class ConnectionController {
  /**
   * POST /api/connections/request/:userId
   * Send a connection request to another user
   */
  async sendRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const requesterId = req.userId!;
      const { userId: receiverId } = req.params;

      await connectionService.sendConnectionRequest(requesterId, receiverId);

      res.status(201).json({
        message: 'Connection request sent successfully',
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'User not found') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (
          error.message.includes('Cannot send') ||
          error.message.includes('already') ||
          error.message.includes('rejected')
        ) {
          res.status(400).json({ error: error.message });
          return;
        }
      }
      next(error);
    }
  }

  /**
   * GET /api/connections
   * Get all accepted connections (user IDs)
   */
  async getConnections(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const connectionIds = await connectionService.getConnections(userId);

      // Per task.md requirement: "returns a list connected profiles, containing only the id and nothing else"
      res.status(200).json(connectionIds);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/connections/requests/incoming
   * Get incoming connection requests (user IDs)
   */
  async getIncomingRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const requestIds = await connectionService.getIncomingRequests(userId);

      res.status(200).json({
        requests: requestIds,
        count: requestIds.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/connections/requests/outgoing
   * Get outgoing connection requests (user IDs)
   */
  async getOutgoingRequests(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const requestIds = await connectionService.getOutgoingRequests(userId);

      res.status(200).json({
        requests: requestIds,
        count: requestIds.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/connections/requests/:userId/accept
   * Accept a connection request
   */
  async acceptRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { userId: requesterId } = req.params;

      await connectionService.acceptRequest(userId, requesterId);

      res.status(200).json({
        message: 'Connection request accepted',
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Connection request not found') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message.includes('not pending')) {
          res.status(400).json({ error: error.message });
          return;
        }
      }
      next(error);
    }
  }

  /**
   * PUT /api/connections/requests/:userId/reject
   * Reject a connection request
   */
  async rejectRequest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { userId: requesterId } = req.params;

      await connectionService.rejectRequest(userId, requesterId);

      res.status(200).json({
        message: 'Connection request rejected',
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Connection request not found') {
          res.status(404).json({ error: error.message });
          return;
        }
        if (error.message.includes('not pending')) {
          res.status(400).json({ error: error.message });
          return;
        }
      }
      next(error);
    }
  }

  /**
   * DELETE /api/connections/:userId
   * Disconnect from a user
   */
  async disconnect(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { userId: otherUserId } = req.params;

      await connectionService.disconnect(userId, otherUserId);

      res.status(200).json({
        message: 'Disconnected successfully',
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'Connection not found') {
        res.status(404).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  /**
   * GET /api/connections/status/:userId
   * Check connection status with another user
   */
  async getConnectionStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;
      const { userId: otherUserId } = req.params;

      const isConnected = await connectionService.areConnected(userId, otherUserId);
      const requestStatus = await connectionService.hasConnectionRequest(userId, otherUserId);

      res.status(200).json({
        connected: isConnected,
        requestStatus, // 'sent', 'received', or null
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/connections/count
   * Get connection count
   */
  async getConnectionCount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.userId!;

      const count = await connectionService.getConnectionCount(userId);

      res.status(200).json({ count });
    } catch (error) {
      next(error);
    }
  }
}

export default new ConnectionController();