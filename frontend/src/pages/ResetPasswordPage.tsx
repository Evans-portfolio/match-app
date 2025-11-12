import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { authService } from '../services/auth.service';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token');
  
  const [token, setToken] = useState(tokenFromUrl || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [userEmail, setUserEmail] = useState('');
  
  const navigate = useNavigate();

  useEffect(() => {
    if (token) {
      verifyToken(token);
    }
  }, [token]);

  const verifyToken = async (tokenToVerify: string) => {
    setVerifying(true);
    setError('');
    
    try {
      const result = await authService.verifyResetToken(tokenToVerify);
      setTokenValid(result.valid);
      
      if (result.valid && result.email) {
        setUserEmail(result.email);
      } else {
        setError(result.error || 'Invalid or expired reset token');
      }
    } catch {
      setTokenValid(false);
      setError('Failed to verify reset token');
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await authService.resetPassword(token, newPassword);
      setSuccess(response.message);
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      const error = err as { response?: { data?: { error?: string } } };
      setError(error.response?.data?.error || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 font-medium">Verifying reset token... 🔍</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 px-4 py-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 text-6xl animate-pulse opacity-20">🔐</div>
        <div className="absolute top-1/3 right-20 text-5xl animate-bounce opacity-20">🎯</div>
        <div className="absolute bottom-32 left-1/3 text-4xl animate-pulse opacity-20" style={{ animationDelay: '1s' }}>🎨</div>
        <div className="absolute bottom-20 right-1/4 text-5xl animate-bounce opacity-20" style={{ animationDelay: '0.5s' }}>✨</div>
      </div>

      <div className="max-w-md w-full relative">
        <div className="bg-white rounded-3xl shadow-2xl p-8 transform transition-all duration-300 hover:scale-105 hover:shadow-3xl border-4 border-emerald-200">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4 animate-bounce">🔓</div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 bg-clip-text text-transparent mb-2">
              Match-Me
            </h1>
            <p className="text-gray-600 text-sm">Create your new password! 🔑</p>
          </div>

          <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Reset Password 🛡️</h2>
          
          {!token || tokenValid === false ? (
            <div className="space-y-4">
              <div className="text-red-600 text-sm bg-red-50 border-2 border-red-200 p-3 rounded-xl">
                {error || 'Please enter a valid reset token'}
              </div>
              
              <div>
                <label htmlFor="token" className="block text-sm font-semibold text-gray-700 mb-2">
                  🔑 Reset Token
                </label>
                <input
                  id="token"
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all"
                  placeholder="Enter your reset token"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Paste the token from your email or the forgot password page
                </p>
              </div>
              
              <button
                onClick={() => token && verifyToken(token)}
                disabled={!token}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 px-4 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 transition-all transform hover:scale-105"
              >
                Verify Token 🔍
              </button>
            </div>
          ) : tokenValid && !success ? (
            <>
              {userEmail && (
                <div className="mb-6 p-4 bg-emerald-50 border-2 border-emerald-200 rounded-xl">
                  <p className="text-sm text-gray-600 text-center">
                    Resetting password for: <strong className="text-emerald-700">{userEmail}</strong>
                  </p>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                    🔒 New Password
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all hover:border-emerald-300"
                    placeholder="Min 6 characters"
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-700 mb-2">
                    ✅ Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent transition-all hover:border-emerald-300"
                    placeholder="Same as above"
                  />
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 border-2 border-red-200 p-4 rounded-xl animate-shake">
                    ❌ {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white py-3 px-6 rounded-xl font-semibold hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
                >
                  {loading ? '🔄 Resetting Password...' : '✨ Reset Password'}
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-4">
              <div className="text-green-600 text-sm bg-green-50 border-2 border-green-200 p-4 rounded-xl text-center">
                ✅ {success}
              </div>
              <p className="text-center text-gray-600 flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Redirecting to login...
              </p>
            </div>
          )}

          <div className="mt-8 text-center space-y-3">
            <Link to="/login" className="block text-emerald-600 hover:text-emerald-700 text-sm font-medium hover:underline transition-colors">
              ← Back to Login
            </Link>
            <Link to="/forgot-password" className="block text-emerald-600 hover:text-emerald-700 text-sm font-medium hover:underline transition-colors">
              Request New Reset Link
            </Link>
          </div>
        </div>

        <p className="text-center mt-6 text-gray-600 text-sm">
          Back to connecting through shared passions 🎯
        </p>
      </div>
    </div>
  );
}