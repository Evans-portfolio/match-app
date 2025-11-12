import type { User } from '../../types';

interface UserCardProps {
  user: User;
  matchScore?: number;
  onViewProfile?: () => void;
  onSendRequest?: () => void;
  onDismiss?: () => void;
  showActions?: boolean;
}

export function UserCard({ 
  user, 
  matchScore, 
  onViewProfile, 
  onSendRequest, 
  onDismiss,
  showActions = true 
}: UserCardProps) {
  const getInitials = () => {
    if (user.profile?.firstName && user.profile?.lastName) {
      return `${user.profile.firstName[0]}${user.profile.lastName[0]}`.toUpperCase();
    }
    if (user.profile?.username) {
      return user.profile.username.slice(0, 2).toUpperCase();
    }
    return user.email.slice(0, 2).toUpperCase();
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      {/* Profile Picture */}
      <div className="relative h-64 bg-gradient-to-br from-blue-400 to-purple-500">
        {user.profile?.profilePicture ? (
          <img
            src={user.profile.profilePicture}
            alt={user.profile.username || 'Profile'}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-6xl font-bold text-white">
              {getInitials()}
            </div>
          </div>
        )}
        
        {/* Match Score Badge */}
        {matchScore !== undefined && (
          <div className="absolute top-4 right-4 bg-white rounded-full px-3 py-1 shadow-md">
            <span className="text-sm font-semibold text-blue-600">
              {Math.round(matchScore * 100)}% Match
            </span>
          </div>
        )}
      </div>

      {/* User Info */}
      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-2xl font-bold text-gray-900 mb-1">
            {user.profile?.firstName && user.profile?.lastName
              ? `${user.profile.firstName} ${user.profile.lastName}`
              : user.profile?.username || 'Anonymous'}
          </h3>
          {user.location && (
            <p className="text-gray-600 text-sm flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {user.location.name}, {user.location.country}
            </p>
          )}
        </div>

        {/* About Me */}
        {user.profile?.aboutMe && (
          <p className="text-gray-700 mb-4 line-clamp-3">
            {user.profile.aboutMe}
          </p>
        )}

        {/* Interests Preview */}
        {user.bio?.interests && user.bio.interests.length > 0 && (
          <div className="mb-4">
            <div className="flex flex-wrap gap-2">
              {user.bio.interests.slice(0, 3).map((interest, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs"
                >
                  {interest}
                </span>
              ))}
              {user.bio.interests.length > 3 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                  +{user.bio.interests.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex space-x-2 mt-4">
            {onViewProfile && (
              <button
                onClick={onViewProfile}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
              >
                View Profile
              </button>
            )}
            {onSendRequest && (
              <button
                onClick={onSendRequest}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Connect
              </button>
            )}
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="px-4 py-2 bg-red-100 text-red-600 rounded-md hover:bg-red-200 transition-colors"
              >
                ✕
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
