import { Router } from 'express';
import connectionController from '../controllers/connection.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { uuidParamValidation } from '../middleware/validation.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/connections
 * Get all accepted connections (user IDs)
 */
router.get('/', connectionController.getConnections.bind(connectionController));

/**
 * GET /api/connections/count
 * Get connection count
 * IMPORTANT: Must come before other routes with params
 */
router.get('/count', connectionController.getConnectionCount.bind(connectionController));

/**
 * GET /api/connections/requests/incoming
 * Get incoming connection requests
 * IMPORTANT: Must come before /:userId routes
 */
router.get('/requests/incoming', connectionController.getIncomingRequests.bind(connectionController));

/**
 * GET /api/connections/requests/outgoing
 * Get outgoing connection requests
 * IMPORTANT: Must come before /:userId routes
 */
router.get('/requests/outgoing', connectionController.getOutgoingRequests.bind(connectionController));

/**
 * POST /api/connections/request/:userId
 * Send a connection request to another user
 */
router.post('/request/:userId', uuidParamValidation('userId'), connectionController.sendRequest.bind(connectionController));

/**
 * PUT /api/connections/requests/:userId/accept
 * Accept a connection request
 */
router.put('/requests/:userId/accept', uuidParamValidation('userId'), connectionController.acceptRequest.bind(connectionController));

/**
 * PUT /api/connections/requests/:userId/reject
 * Reject a connection request
 */
router.put('/requests/:userId/reject', uuidParamValidation('userId'), connectionController.rejectRequest.bind(connectionController));

/**
 * GET /api/connections/status/:userId
 * Check connection status with another user
 */
router.get('/status/:userId', uuidParamValidation('userId'), connectionController.getConnectionStatus.bind(connectionController));

/**
 * DELETE /api/connections/:userId
 * Disconnect from a user
 */
router.delete('/:userId', uuidParamValidation('userId'), connectionController.disconnect.bind(connectionController));

export default router;