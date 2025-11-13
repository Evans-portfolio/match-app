import { useAuth } from '../hooks';
import { Link } from 'react-router-dom';
import { 
  FaUserCircle, 
  FaBullseye, 
  FaComments, 
  FaNetworkWired
} from 'react-icons/fa';
import { MatchMeLogo } from '../components/common/MatchMeLogo';

export function HomePage() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Modern Navbar */}
      <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b-4 border-blue-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center space-x-3">
              <MatchMeLogo size="sm" showText={false} />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Match-Me
              </h1>
            </div>
            <button
              onClick={logout}
              className="px-6 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl hover:from-red-600 hover:to-pink-600 transition-all transform hover:scale-105 font-semibold shadow-md"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        {/* Hero Section */}
        <div className="text-center mb-16 relative">
          <div className="inline-block mb-6">
            <div className="flex items-center justify-center space-x-3">
              <FaBullseye className="text-blue-600 text-5xl" />
            </div>
          </div>
          <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 bg-clip-text text-transparent mb-6">
            Welcome to Your Community!
          </h2>
          <p className="text-2xl text-gray-700 font-medium mb-3">
            Connect with people who share your passions
          </p>
          <p className="text-lg text-gray-600">
            Discover amazing connections through hobbies, interests & more!
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {/* Profile Card */}
          <Link
            to="/profile"
            className="group bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transition-all transform hover:scale-105 border-4 border-blue-200"
          >
            <div className="text-center">
              <div className="mb-4 transform group-hover:scale-110 transition-transform">
                <FaUserCircle className="text-blue-600 text-6xl mx-auto" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">My Profile</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Showcase your personality & interests
              </p>
            </div>
          </Link>

          {/* Recommendations Card */}
          <Link
            to="/recommendations"
            className="group bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transition-all transform hover:scale-105 border-4 border-indigo-200"
          >
            <div className="text-center">
              <div className="mb-4 transform group-hover:scale-110 transition-transform">
                <FaBullseye className="text-indigo-600 text-6xl mx-auto" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Discover</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Find people with shared interests
              </p>
            </div>
          </Link>

          {/* Connections Card */}
          <Link
            to="/connections"
            className="group bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transition-all transform hover:scale-105 border-4 border-purple-200"
          >
            <div className="text-center">
              <div className="mb-4 transform group-hover:scale-110 transition-transform">
                <FaNetworkWired className="text-purple-600 text-6xl mx-auto" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Connections</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Manage your growing network
              </p>
            </div>
          </Link>

          {/* Chat Card */}
          <Link
            to="/chat"
            className="group bg-white rounded-3xl shadow-xl p-8 hover:shadow-2xl transition-all transform hover:scale-105 border-4 border-blue-200"
          >
            <div className="text-center">
              <div className="mb-4 transform group-hover:scale-110 transition-transform">
                <FaComments className="text-blue-600 text-6xl mx-auto" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Messages</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Chat & build friendships
              </p>
            </div>
          </Link>
        </div>

        {/* Getting Started Guide */}
        <div className="bg-white rounded-3xl shadow-2xl p-10 border-4 border-blue-200 relative overflow-hidden">
          <div className="relative">
            <h3 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent">
              Quick Start Guide
            </h3>
            
            <div className="space-y-6">
              {/* Step 1 */}
              <div className="flex items-start group hover:bg-blue-50 p-4 rounded-2xl transition-all">
                <span className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl flex items-center justify-center font-bold text-xl mr-6 shadow-lg group-hover:scale-110 transition-transform">
                  1
                </span>
                <div>
                  <h4 className="font-bold text-xl text-gray-900 mb-2">
                    Complete Your Profile
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Share your interests, hobbies, favorite music, food preferences, and what you're looking for in connections
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start group hover:bg-indigo-50 p-4 rounded-2xl transition-all">
                <span className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl flex items-center justify-center font-bold text-xl mr-6 shadow-lg group-hover:scale-110 transition-transform">
                  2
                </span>
                <div>
                  <h4 className="font-bold text-xl text-gray-900 mb-2">
                    Browse Recommendations
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Discover people matched based on your profile - we'll show you the best connections first!
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start group hover:bg-purple-50 p-4 rounded-2xl transition-all">
                <span className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl flex items-center justify-center font-bold text-xl mr-6 shadow-lg group-hover:scale-110 transition-transform">
                  3
                </span>
                <div>
                  <h4 className="font-bold text-xl text-gray-900 mb-2">
                    Send Connection Requests
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Found someone interesting? Send them a connection request and start building your network
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start group hover:bg-blue-50 p-4 rounded-2xl transition-all">
                <span className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-2xl flex items-center justify-center font-bold text-xl mr-6 shadow-lg group-hover:scale-110 transition-transform">
                  4
                </span>
                <div>
                  <h4 className="font-bold text-xl text-gray-900 mb-2">
                    Start Chatting
                  </h4>
                  <p className="text-gray-600 leading-relaxed">
                    Once connected, start real-time conversations and build meaningful friendships!
                  </p>
                </div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="mt-10 text-center">
              <Link
                to="/profile/edit"
                className="inline-block px-8 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-2xl font-bold text-lg hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-xl"
              >
                Get Started Now!
              </Link>
            </div>
          </div>
        </div>

        {/* Footer tagline */}
        <div className="text-center mt-12">
          <p className="text-gray-600 text-lg font-medium">
            Professional networking made personal
          </p>
        </div>
      </main>
    </div>
  );
}