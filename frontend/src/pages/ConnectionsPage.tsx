import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { connectionService } from '../services/connection.service';
import { useSocket } from '../hooks/useSocket';
import type { ConnectionRequest } from '../services/connection.service';
import { FaHandshake, FaInbox, FaPaperPlane } from 'react-icons/fa';

export function ConnectionsPage() {
  const queryClient = useQueryClient();
  const socket = useSocket();
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing' | 'connections'>('incoming');

  // Listen for socket events and update queries
  useEffect(() => {
    const cleanupDisconnect = socket.onUserDisconnected(() => {
      // Refresh all connection queries when someone disconnects from us
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    });

    const cleanupNewRequest = socket.onNewConnectionRequest(() => {
      // Refresh incoming requests when new request arrives
      queryClient.invalidateQueries({ queryKey: ['connections', 'incoming'] });
    });

    const cleanupAccepted = socket.onConnectionAccepted(() => {
      // Refresh all lists when request is accepted
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    });

    const cleanupRejected = socket.onConnectionRejected(() => {
      // Refresh outgoing requests when request is rejected
      queryClient.invalidateQueries({ queryKey: ['connections', 'outgoing'] });
    });

    return () => {
      cleanupDisconnect();
      cleanupNewRequest();
      cleanupAccepted();
      cleanupRejected();
    };
  }, [socket, queryClient]);

  // Refresh notification count when user visits this page or when incoming requests change
  const incomingQuery = useQuery({
    queryKey: ['connections', 'incoming'],
    queryFn: () => connectionService.getIncomingRequests(),
  });

  const outgoingQuery = useQuery({
    queryKey: ['connections', 'outgoing'],
    queryFn: () => connectionService.getOutgoingRequests(),
  });

  const connectionsQuery = useQuery({
    queryKey: ['connections', 'accepted'],
    queryFn: () => connectionService.getConnections(),
  });

  const acceptMutation = useMutation({
    mutationFn: (requestId: string) => connectionService.acceptRequest(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (requestId: string) => connectionService.rejectRequest(requestId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: (userId: string) => connectionService.disconnect(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });

  const handleAccept = async (requestId: string) => {
    try {
      await acceptMutation.mutateAsync(requestId);
    } catch (err) {
      console.error('Failed to accept request:', err);
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await rejectMutation.mutateAsync(requestId);
    } catch (err) {
      console.error('Failed to reject request:', err);
    }
  };

  const handleDisconnect = async (userId: string) => {
    if (window.confirm('Are you sure you want to disconnect?')) {
      try {
        await disconnectMutation.mutateAsync(userId);
      } catch (err) {
        console.error('Failed to disconnect:', err);
      }
    }
  };

  const renderConnectionCard = (connection: ConnectionRequest, type: 'incoming' | 'outgoing' | 'connection') => {
    const user = type === 'incoming' ? connection.sender : connection.receiver;
    if (!user) return null;

    return (
      <div key={connection.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
        <div className="flex items-start space-x-4">
          {/* Profile Picture */}
          <div className="flex-shrink-0">
            {user.profile?.profilePicture ? (
              <img
                src={user.profile.profilePicture}
                alt={user.profile.username || 'Profile'}
                className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                <span className="text-white font-bold text-xl">
                  {user.profile?.username?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* User Info */}
          <div className="flex-1">
            <Link 
              to={`/profile/${user.id}`}
              className="text-lg font-semibold text-blue-600 hover:text-blue-800 hover:underline"
            >
              {user.profile?.firstName && user.profile?.lastName
                ? `${user.profile.firstName} ${user.profile.lastName}`
                : user.profile?.username || 'Anonymous'}
            </Link>
            {user.location && (
              <p className="text-sm text-gray-600 flex items-center mt-1">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                {user.location.name}, {user.location.country}
              </p>
            )}
            {user.profile?.aboutMe && (
              <p className="text-sm text-gray-600 mt-2 line-clamp-2">{user.profile.aboutMe}</p>
            )}
            {user.bio?.interests && user.bio.interests.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {user.bio.interests.slice(0, 3).map((interest, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            )}
            {connection.createdAt && (
              <p className="text-xs text-gray-500 mt-2">
                {type === 'incoming' && 'Received '}
                {type === 'outgoing' && 'Sent '}
                {type === 'connection' && 'Connected '}
                {new Date(connection.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex-shrink-0">
            {type === 'incoming' && (
              <div className="flex flex-col space-y-2">
                <button
                  onClick={() => handleAccept(connection.id)}
                  disabled={acceptMutation.isPending}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 transition-colors text-sm"
                >
                  Accept
                </button>
                <button
                  onClick={() => handleReject(connection.id)}
                  disabled={rejectMutation.isPending}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-gray-400 transition-colors text-sm"
                >
                  Reject
                </button>
              </div>
            )}
            {type === 'outgoing' && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-yellow-600 bg-yellow-50 px-3 py-1 rounded-full">
                  Pending
                </span>
              </div>
            )}
            {type === 'connection' && (
              <div className="flex flex-col space-y-2">
                <Link
                  to={`/chats?userId=${user.id}`}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm text-center"
                >
                  Message
                </Link>
                <button
                  onClick={() => handleDisconnect(user.id)}
                  disabled={disconnectMutation.isPending}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 disabled:bg-gray-100 transition-colors text-sm"
                >
                  Disconnect
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-4xl font-bold text-gray-900 mb-8">Connections</h1>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('incoming')}
                className={`flex-1 py-4 px-6 text-center border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'incoming'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Incoming Requests
                {incomingQuery.data && incomingQuery.data.total > 0 && (
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs">
                    {incomingQuery.data.total}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('outgoing')}
                className={`flex-1 py-4 px-6 text-center border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'outgoing'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Sent Requests
                {outgoingQuery.data && outgoingQuery.data.total > 0 && (
                  <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                    {outgoingQuery.data.total}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('connections')}
                className={`flex-1 py-4 px-6 text-center border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'connections'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Connections
                {connectionsQuery.data && connectionsQuery.data.total > 0 && (
                  <span className="ml-2 px-2 py-1 bg-green-100 text-green-600 rounded-full text-xs">
                    {connectionsQuery.data.total}
                  </span>
                )}
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {activeTab === 'incoming' && (
            <>
              {incomingQuery.isLoading && (
                <div className="text-center py-12 text-gray-600">Loading...</div>
              )}
              {incomingQuery.error && (
                <div className="text-center py-12 text-red-600">Failed to load incoming requests</div>
              )}
              {incomingQuery.data?.connections && incomingQuery.data.connections.length > 0 ? (
                incomingQuery.data.connections.map((connection) =>
                  renderConnectionCard(connection, 'incoming')
                )
              ) : (
                <div className="text-center py-12">
                  <FaInbox className="text-gray-400 text-6xl mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">No incoming requests</h2>
                  <p className="text-gray-600">You don't have any pending connection requests</p>
                </div>
              )}
            </>
          )}

          {activeTab === 'outgoing' && (
            <>
              {outgoingQuery.isLoading && (
                <div className="text-center py-12 text-gray-600">Loading...</div>
              )}
              {outgoingQuery.error && (
                <div className="text-center py-12 text-red-600">Failed to load outgoing requests</div>
              )}
              {outgoingQuery.data?.connections && outgoingQuery.data.connections.length > 0 ? (
                outgoingQuery.data.connections.map((connection) =>
                  renderConnectionCard(connection, 'outgoing')
                )
              ) : (
                <div className="text-center py-12">
                  <FaPaperPlane className="text-gray-400 text-6xl mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">No sent requests</h2>
                  <p className="text-gray-600 mb-6">You haven't sent any connection requests yet</p>
                  <Link
                    to="/recommendations"
                    className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Find People to Connect
                  </Link>
                </div>
              )}
            </>
          )}

          {activeTab === 'connections' && (
            <>
              {connectionsQuery.isLoading && (
                <div className="text-center py-12 text-gray-600">Loading...</div>
              )}
              {connectionsQuery.error && (
                <div className="text-center py-12 text-red-600">Failed to load connections</div>
              )}
              {connectionsQuery.data?.connections && connectionsQuery.data.connections.length > 0 ? (
                connectionsQuery.data.connections.map((connection) =>
                  renderConnectionCard(connection, 'connection')
                )
              ) : (
                <div className="text-center py-12">
                  <FaHandshake className="text-gray-400 text-6xl mx-auto mb-4" />
                  <h2 className="text-2xl font-semibold text-gray-900 mb-2">No connections yet</h2>
                  <p className="text-gray-600 mb-6">Start connecting with people you like</p>
                  <Link
                    to="/recommendations"
                    className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Browse Recommendations
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </main>
  );
}
