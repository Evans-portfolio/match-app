import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { userService } from '../services/user.service';
import type { User } from '../types';
import { FaArrowLeft, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

export function UserProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [fullUser, setFullUser] = useState<User | null>(null);

  // Fetch user basic info
  const { data: user, isLoading: userLoading, error: userError } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => userService.getUser(userId!),
    enabled: !!userId,
  });

  // Fetch user profile
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['user-profile', userId],
    queryFn: () => userService.getUserProfile(userId!),
    enabled: !!userId,
  });

  // Fetch user bio
  const { data: bio, isLoading: bioLoading } = useQuery({
    queryKey: ['user-bio', userId],
    queryFn: () => userService.getUserBio(userId!),
    enabled: !!userId,
  });

  useEffect(() => {
    if (user && profile && bio) {
      setFullUser({
        ...user,
        profile,
        bio,
      });
    }
  }, [user, profile, bio]);

  if (userError) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-4">
            {userError instanceof Error ? userError.message : 'Failed to load user profile'}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (userLoading || profileLoading || bioLoading || !fullUser) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const getInitials = () => {
    if (fullUser.profile?.firstName && fullUser.profile?.lastName) {
      return `${fullUser.profile.firstName[0]}${fullUser.profile.lastName[0]}`.toUpperCase();
    }
    if (fullUser.profile?.username) {
      return fullUser.profile.username.slice(0, 2).toUpperCase();
    }
    return '??';
  };

  const getDisplayName = () => {
    if (fullUser.profile?.username) {
      return fullUser.profile.username;
    }
    if (fullUser.profile?.firstName && fullUser.profile?.lastName) {
      return `${fullUser.profile.firstName} ${fullUser.profile.lastName}`;
    }
    return 'User';
  };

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
              <Link to="/profile" className="text-gray-600 hover:text-gray-900">
                My Profile
              </Link>
              <Link to="/recommendations" className="text-gray-600 hover:text-gray-900">
                Discover
              </Link>
              <Link to="/connections" className="text-gray-600 hover:text-gray-900">
                Connections
              </Link>
              <Link to="/chat" className="text-gray-600 hover:text-gray-900">
                Messages
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <FaArrowLeft className="mr-2" />
          Back
        </button>

        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-8">
            <div className="flex items-center space-x-6">
              {/* Profile Picture */}
              <div className="relative">
                {fullUser.profile?.profilePicture ? (
                  <img
                    src={fullUser.profile.profilePicture}
                    alt={getDisplayName()}
                    className="w-32 h-32 rounded-full border-4 border-white object-cover"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-300 flex items-center justify-center text-4xl font-bold text-gray-600">
                    {getInitials()}
                  </div>
                )}
              </div>

              {/* Basic Info */}
              <div className="flex-1 text-white">
                <h1 className="text-3xl font-bold mb-2">{getDisplayName()}</h1>
                {fullUser.profile?.location && (
                  <div className="flex items-center text-white/90 mb-2">
                    <FaMapMarkerAlt className="mr-2" />
                    <span>{fullUser.profile.location.name}, {fullUser.profile.location.country}</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-col space-y-2">
                <Link
                  to={`/chat?userId=${userId}`}
                  className="flex items-center px-4 py-2 bg-white text-blue-600 rounded-md hover:bg-blue-50 transition-colors"
                >
                  <FaEnvelope className="mr-2" />
                  Message
                </Link>
              </div>
            </div>
          </div>

          {/* About Me */}
          {fullUser.profile?.aboutMe && (
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">About Me</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{fullUser.profile.aboutMe}</p>
            </div>
          )}

          {/* Bio Information */}
          {fullUser.bio && (
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Interests & Hobbies</h2>

              <div className="space-y-4">
                {/* Interests */}
                {fullUser.bio.interests && fullUser.bio.interests.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Interests</h3>
                    <div className="flex flex-wrap gap-2">
                      {fullUser.bio.interests.map((interest, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hobbies */}
                {fullUser.bio.hobbies && fullUser.bio.hobbies.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Hobbies</h3>
                    <div className="flex flex-wrap gap-2">
                      {fullUser.bio.hobbies.map((hobby, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm"
                        >
                          {hobby}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Music Genres */}
                {fullUser.bio.musicGenres && fullUser.bio.musicGenres.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Music</h3>
                    <div className="flex flex-wrap gap-2">
                      {fullUser.bio.musicGenres.map((genre, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Food Preferences */}
                {fullUser.bio.foodPreferences && fullUser.bio.foodPreferences.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Food</h3>
                    <div className="flex flex-wrap gap-2">
                      {fullUser.bio.foodPreferences.map((food, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm"
                        >
                          {food}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Travel Style */}
                {fullUser.bio.travelStyle && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Travel Style</h3>
                    <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm">
                      {fullUser.bio.travelStyle}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
