import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { userService } from '../services/user.service';
import type { MyProfile } from '../types';
import { 
  FaHome, 
  FaEdit, 
  FaBullseye, 
  FaExclamationTriangle, 
  FaMapMarkerAlt,
  FaUserCircle,
  FaPalette,
  FaUtensils,
  FaPlane,
  FaComments,
  FaMusic,
  FaEnvelope
} from 'react-icons/fa';
import { MatchMeLogo } from '../components/common/MatchMeLogo';
import { useAuth } from '../contexts/authContext.types';

export function ProfilePage() {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();
  const { userId: currentUserId } = useAuth();
  
  // Определяем, чей профиль показываем - свой или другого пользователя
  const isOwnProfile = !userId || userId === currentUserId;

  const { data: user, isLoading, error } = useQuery<MyProfile>({
    queryKey: ['profile', userId || currentUserId],
    queryFn: () => {
      if (isOwnProfile) {
        return userService.getMyProfile();
      } else {
        return userService.getUserProfileWithBio(userId!);
      }
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-700 font-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-pink-50 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 border-4 border-red-200 text-center">
          <FaExclamationTriangle className="text-red-500 text-6xl mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Oops! Profile not found</h2>
          <p className="text-gray-600 mb-6">We couldn't load this profile. It might not exist or you don't have permission to view it.</p>
          <Link
            to="/"
            className="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all transform hover:scale-105"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const profileComplete = user.bio?.isCompleted;
  const displayName = user.firstName && user.lastName
    ? `${user.firstName} ${user.lastName}`
    : user.username || 'Anonymous User';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Navigation Bar */}
      <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b-4 border-blue-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors font-medium"
            >
              <span className="text-2xl">←</span>
              <span>Back</span>
            </button>
            <div className="flex items-center space-x-3">
              <MatchMeLogo size="sm" showText={false} />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Profile
              </h1>
            </div>
            <Link
              to="/"
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold flex items-center space-x-2"
            >
              <FaHome />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        {/* Profile Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-blue-200">
          {/* Header Section with gradient */}
          <div className="h-32 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 relative">
            <div className="absolute inset-0 bg-black/10"></div>
          </div>

          {/* Profile Content */}
          <div className="relative px-8 pb-8">
            {/* Profile Picture */}
            <div className="flex justify-center -mt-16 mb-6">
              <div className="relative">
                {user.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={displayName}
                    className="w-32 h-32 rounded-full border-6 border-white shadow-2xl object-cover ring-4 ring-blue-200"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full border-6 border-white shadow-2xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center ring-4 ring-blue-200">
                    <FaUserCircle className="text-white text-5xl" />
                  </div>
                )}
                {profileComplete && (
                  <div className="absolute bottom-0 right-0 bg-green-500 rounded-full p-2 border-4 border-white shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </div>
            </div>

            {/* Name and Username */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{displayName}</h2>
              {user.username && (
                <p className="text-lg text-gray-600">@{user.username}</p>
              )}
              {user.location && (
                <p className="text-md text-gray-500 mt-2 flex items-center justify-center">
                  <FaMapMarkerAlt className="mr-2" />
                  {user.location.name}, {user.location.country}
                </p>
              )}
              {/* Email - только для своего профиля */}
              {isOwnProfile && user.email && (
                <p className="text-md text-gray-500 mt-2 flex items-center justify-center">
                  <FaEnvelope className="mr-2" />
                  {user.email}
                </p>
              )}
            </div>

            {/* Кнопка отправки сообщения - для чужих профилей */}
            {!isOwnProfile && (
              <div className="flex justify-center gap-4 mb-8">
                <button
                  onClick={() => navigate(`/chats?userId=${userId}`)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all transform hover:scale-105 shadow-lg flex items-center space-x-2"
                >
                  <FaComments />
                  <span>Send Message</span>
                </button>
              </div>
            )}

            {/* Edit Buttons - только для своего профиля */}
            {isOwnProfile && (
              <div className="flex justify-center gap-4 mb-8">
                  <Link
                    to="/profile/edit"
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all transform hover:scale-105 shadow-lg flex items-center space-x-2"
                  >
                    <FaEdit />
                    <span>Edit Profile</span>
                  </Link>
                  <Link
                    to="/profile/edit-bio"
                    className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg flex items-center space-x-2"
                  >
                    <FaBullseye />
                    <span>Edit Interests</span>
                  </Link>
              </div>
            )}

            {/* Profile Completion Alert - только для своего профиля */}
            {isOwnProfile && !profileComplete && (
              <div className="mb-8 bg-gradient-to-r from-yellow-50 to-amber-50 border-4 border-yellow-300 rounded-2xl p-6">
                <div className="flex items-start">
                  <FaExclamationTriangle className="text-yellow-600 text-4xl mr-4" />
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-yellow-800 mb-2">
                      Complete Your Profile!
                    </h3>
                    <p className="text-yellow-700 mb-4">
                      Fill out your bio to start getting matched with people who share your interests!
                    </p>
                    <Link
                      to="/profile/edit-bio"
                      className="inline-block px-6 py-2 bg-gradient-to-r from-yellow-500 to-amber-500 text-white rounded-xl font-semibold hover:from-yellow-600 hover:to-amber-600 transition-all transform hover:scale-105"
                    >
                      Complete Now
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* About Me Section */}
            {user.aboutMe && (
              <div className="mb-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-blue-200">
                <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center">
                  <FaComments className="mr-2" />
                  About Me
                </h3>
                <p className="text-gray-700 leading-relaxed">{user.aboutMe}</p>
              </div>
            )}

            {/* Interests Grid */}
            {user.bio && profileComplete && (
              <div className="space-y-6">
                {/* Interests */}
                {user.bio.interests && user.bio.interests.length > 0 && (
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border-2 border-blue-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                      <FaBullseye className="mr-2" />
                      Interests
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {user.bio.interests.map((interest) => (
                        <span
                          key={interest}
                          className="px-4 py-2 bg-white border-2 border-blue-300 rounded-full text-sm font-medium text-gray-800 shadow-sm"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hobbies */}
                {user.bio.hobbies && user.bio.hobbies.length > 0 && (
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border-2 border-indigo-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                      <FaPalette className="mr-2" />
                      Hobbies
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {user.bio.hobbies.map((hobby) => (
                        <span
                          key={hobby}
                          className="px-4 py-2 bg-white border-2 border-indigo-300 rounded-full text-sm font-medium text-gray-800 shadow-sm"
                        >
                          {hobby}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Music */}
                {user.bio.musicGenres && user.bio.musicGenres.length > 0 && (
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border-2 border-purple-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                      <FaMusic className="mr-2" />
                      Music Genres
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {user.bio.musicGenres.map((genre) => (
                        <span
                          key={genre}
                          className="px-4 py-2 bg-white border-2 border-purple-300 rounded-full text-sm font-medium text-gray-800 shadow-sm"
                        >
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Food Preferences */}
                {user.bio.foodPreferences && user.bio.foodPreferences.length > 0 && (
                  <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-2xl p-6 border-2 border-cyan-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                      <FaUtensils className="mr-2" />
                      Food Preferences
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {user.bio.foodPreferences.map((food) => (
                        <span
                          key={food}
                          className="px-4 py-2 bg-white border-2 border-cyan-300 rounded-full text-sm font-medium text-gray-800 shadow-sm"
                        >
                          {food}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Travel Style */}
                {user.bio.travelStyle && (
                  <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-2xl p-6 border-2 border-teal-200">
                    <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center">
                      <FaPlane className="mr-2" />
                      Travel Style
                    </h3>
                    <p className="text-lg font-medium text-gray-800">{user.bio.travelStyle}</p>
                  </div>
                )}
              </div>
            )}


          </div>
        </div>
      </main>
    </div>
  );
}