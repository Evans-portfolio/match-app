import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { recommendationService } from '../services/recommendation.service';
import { connectionService } from '../services/connection.service';
import { userService } from '../services/user.service';
import { UserCard } from '../components/common/UserCard';
import type { User } from '../types';
import { FaEdit, FaSearch } from 'react-icons/fa';
import { MatchMeLogo } from '../components/common/MatchMeLogo';

interface RecommendationWithUser {
  userId: string;
  user: User | null;
  isLoading: boolean;
}

export function RecommendationsPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [limit] = useState(10); // Per requirement #15: max 10 recommendations
  const [recommendations, setRecommendations] = useState<RecommendationWithUser[]>([]);

  // Fetch recommendation IDs
  const { data, isLoading, error } = useQuery({
    queryKey: ['recommendations', limit],
    queryFn: () => recommendationService.getRecommendations(limit),
  });

  // Fetch user data for each recommendation ID
  useEffect(() => {
    if (!data) return;

    const fetchUsers = async () => {
      const recs: RecommendationWithUser[] = data.map(userId => ({
        userId,
        user: null,
        isLoading: true,
      }));
      
      setRecommendations(recs);

      // Fetch user, profile, and bio for each recommendation
      for (let i = 0; i < data.length; i++) {
        const userId = data[i];
        try {
          const [userRes, profileRes, bioRes] = await Promise.all([
            userService.getUser(userId),
            userService.getUserProfile(userId),
            userService.getUserBio(userId),
          ]);

          setRecommendations(prev => prev.map(rec => 
            rec.userId === userId 
              ? { 
                  ...rec, 
                  user: { 
                    ...userRes, 
                    profile: profileRes, 
                    bio: bioRes 
                  },
                  isLoading: false 
                }
              : rec
          ));
        } catch (err) {
          console.error(`Failed to load user ${userId}:`, err);
          setRecommendations(prev => prev.map(rec => 
            rec.userId === userId ? { ...rec, isLoading: false } : rec
          ));
        }
      }
    };

    fetchUsers();
  }, [data]);

  const dismissMutation = useMutation({
    mutationFn: (userId: string) => recommendationService.dismissRecommendation(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
    },
  });

  const sendRequestMutation = useMutation({
    mutationFn: (userId: string) => connectionService.sendRequest(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recommendations'] });
      queryClient.invalidateQueries({ queryKey: ['connections'] });
    },
  });

  const handleDismiss = async (userId: string) => {
    try {
      await dismissMutation.mutateAsync(userId);
    } catch (err) {
      console.error('Failed to dismiss recommendation:', err);
    }
  };

  const handleViewProfile = (userId: string) => {
    navigate(`/profile?userId=${userId}`);
  };

  const handleSendRequest = async (userId: string) => {
    try {
      await sendRequestMutation.mutateAsync(userId);
    } catch (err) {
      console.error('Failed to send connection request:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <Link to="/" className="text-2xl font-bold text-blue-600 flex items-center space-x-2">
                <MatchMeLogo size="sm" showText={false} />
                <span>Match-Me</span>
              </Link>
              <div className="flex space-x-4">
                <Link to="/profile" className="text-gray-600 hover:text-gray-900">
                  My Profile
                </Link>
                <Link to="/edit-profile" className="text-gray-600 hover:text-gray-900">
                  Edit Profile
                </Link>
                <Link to="/connections" className="text-gray-600 hover:text-gray-900">
                  Connections
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-xl text-gray-600">Loading recommendations...</div>
        </div>
      </div>
    );
  }

  if (error) {
    // Check if it's a "profile not completed" error (403)
    const isProfileIncomplete = error instanceof Error && 
      (error.message.includes('Profile must be completed') || 
       error.message.includes('403'));

    return (
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <Link to="/" className="text-2xl font-bold text-blue-600">
                Match-Me
              </Link>
              <div className="flex space-x-4">
                <Link to="/profile" className="text-gray-600 hover:text-gray-900">
                  My Profile
                </Link>
                <Link to="/edit-profile" className="text-gray-600 hover:text-gray-900">
                  Edit Profile
                </Link>
                <Link to="/connections" className="text-gray-600 hover:text-gray-900">
                  Connections
                </Link>
              </div>
            </div>
          </div>
        </nav>
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
            {isProfileIncomplete ? (
              <>
                <FaEdit className="text-blue-600 text-6xl mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  Complete Your Profile
                </h2>
                <p className="text-gray-600 mb-6">
                  You need to complete your profile and bio before you can see recommendations.
                </p>
                <div className="space-y-3">
                  <Link
                    to="/edit-profile"
                    className="block w-full px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
                  >
                    Edit Profile
                  </Link>
                  <Link
                    to="/edit-bio"
                    className="block w-full px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
                  >
                    Complete Bio
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="text-red-600 text-xl mb-4">Failed to load recommendations</p>
                <p className="text-gray-600 mb-4">{error.message}</p>
                <button
                  onClick={() => queryClient.invalidateQueries({ queryKey: ['recommendations'] })}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Try Again
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="text-2xl font-bold text-blue-600">
              Match-Me
            </Link>
            <div className="flex space-x-4">
              <Link
                to="/profile"
                className="text-gray-600 hover:text-gray-900"
              >
                My Profile
              </Link>
              <Link
                to="/connections"
                className="text-gray-600 hover:text-gray-900"
              >
                Connections
              </Link>
              <Link
                to="/chat"
                className="text-gray-600 hover:text-gray-900"
              >
                Messages
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Recommended for You
          </h1>
          <p className="text-gray-600">
            {data?.length || 0} matches found based on your interests and location
          </p>
        </div>

        {/* Recommendations Grid */}
        {recommendations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((rec) => {
              if (rec.isLoading) {
                return (
                  <div key={rec.userId} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                    <div className="flex flex-col items-center">
                      <div className="w-32 h-32 bg-gray-300 rounded-full mb-4"></div>
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                    </div>
                  </div>
                );
              }

              if (!rec.user) {
                return null;
              }

              return (
                <UserCard
                  key={rec.userId}
                  user={rec.user}
                  onViewProfile={() => handleViewProfile(rec.userId)}
                  onSendRequest={() => handleSendRequest(rec.userId)}
                  onDismiss={() => handleDismiss(rec.userId)}
                  showActions={true}
                />
              );
            })}
          </div>
        ) : !isLoading ? (
          <div className="text-center py-12">
            <FaSearch className="text-gray-400 text-6xl mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              No recommendations yet
            </h2>
            <p className="text-gray-600 mb-6">
              Complete your profile to get personalized recommendations
            </p>
            <Link
              to="/profile/edit-bio"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Complete Your Bio
            </Link>
          </div>
        ) : null}
      </main>
    </div>
  );
}
