import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { FaEnvelope } from 'react-icons/fa';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await authService.forgotPassword(email);
      setSuccess(response.message);
      
      if (response.resetToken) {
        setResetToken(response.resetToken);
      }
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } } };
      setError(error.response?.data?.error || 'Failed to request password reset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4 py-12">
      <div className="max-w-md w-full relative">
        <div className="bg-white rounded-3xl shadow-2xl p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-3xl border-4 border-purple-200">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🔑</div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
              Match-Me
            </h1>
            <p className="text-gray-600 text-sm">No worries, we've got you covered!</p>
          </div>

          <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Forgot Password?</h2>
          
          {!success ? (
            <>
              <p className="text-gray-600 text-center mb-6 leading-relaxed">
                Enter your email address and we'll send you instructions to reset your password.
              </p>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                    <FaEnvelope className="mr-2" /> Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 hover:border-purple-300"
                    placeholder="your@email.com"
                  />
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 border-2 border-red-200 p-4 rounded-xl">
                    ❌ {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                >
                  {loading ? 'Sending reset link...' : 'Send Reset Link'}
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-5">
              <div className="text-green-600 text-sm bg-green-50 border-2 border-green-200 p-4 rounded-xl">
                ✅ {success}
              </div>
              
              {resetToken && (
                <div className="bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300 p-5 rounded-xl">
                  <p className="text-sm text-yellow-800 font-semibold mb-3 flex items-center">
                    <span className="text-2xl mr-2">🔑</span>
                    Development Mode - Reset Token:
                  </p>
                  <div className="bg-white p-3 rounded-lg border-2 border-yellow-300 break-all text-xs font-mono mb-3">
                    {resetToken}
                  </div>
                  <p className="text-xs text-yellow-700 mb-4">
                    Copy this token and use it on the reset password page. In production, this would be sent via email!
                  </p>
                  <Link
                    to="/reset-password"
                    className="block w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-4 rounded-xl hover:from-blue-700 hover:to-indigo-700 text-center font-semibold transition-all transform hover:scale-105"
                  >
                    Go to Reset Password
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="mt-8 text-center space-y-3">
            <Link to="/login" className="block text-purple-600 hover:text-purple-700 text-sm font-medium hover:underline transition-colors">
              ← Back to Login
            </Link>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-gray-500">or</span>
              </div>
            </div>
            <Link to="/register" className="block text-purple-600 hover:text-purple-700 text-sm font-medium hover:underline transition-colors">
              Create new account
            </Link>
          </div>
        </div>

        <p className="text-center mt-6 text-gray-600 text-sm">
          Get back to exploring shared interests
        </p>
      </div>
    </div>
  );
}