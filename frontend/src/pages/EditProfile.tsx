import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../services/user.service';

export default function EditProfile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => userService.getMyProfile(),
  });

  // Fetch locations
  const { data: locations, isLoading: locationsLoading, error: locationsError } = useQuery({
    queryKey: ['locations'],
    queryFn: () => userService.getLocations(),
  });

  const [formData, setFormData] = useState({
    username: '',
    firstName: '',
    lastName: '',
    aboutMe: '',
    locationId: '',
  });

  const [pictureFile, setPictureFile] = useState<File | null>(null);
  const [picturePreview, setPicturePreview] = useState<string | null>(null);
  const [error, setError] = useState('');

  // Initialize form when user data loads
  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        aboutMe: user.aboutMe || '',
        locationId: user.location?.id || '',
      });
      if (user.profilePicture) {
        setPicturePreview(user.profilePicture);
      }
    }
  }, [user]);

  const updateProfileMutation = useMutation({
    mutationFn: (data: typeof formData) => userService.updateProfile(data),
    onSuccess: async () => {
      console.log('Profile update successful, refetching and navigating...');
      // Refetch profile data to get fresh data from server
      await queryClient.refetchQueries({ queryKey: ['profile'] });
      console.log('About to navigate to /profile');
      navigate('/profile');
    },
    onError: (error) => {
      console.error('Profile update failed:', error);
    },
  });

  const uploadPictureMutation = useMutation({
    mutationFn: (file: File) => userService.uploadProfilePicture(file),
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ['profile'] });
    },
  });

  const deletePictureMutation = useMutation({
    mutationFn: () => userService.deleteProfilePicture(),
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: ['profile'] });
      setPicturePreview(null);
      setPictureFile(null);
    },
  });

  const handlePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('File must be an image');
        return;
      }
      setPictureFile(file);
      setPicturePreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    console.log('Form submitted with data:', formData);

    try {
      // Upload picture if changed
      if (pictureFile) {
        console.log('Uploading picture...');
        await uploadPictureMutation.mutateAsync(pictureFile);
      }

      // Update profile - navigate is handled in onSuccess
      console.log('Updating profile...');
      await updateProfileMutation.mutateAsync(formData);
      console.log('Profile update mutation completed');
    } catch (err) {
      console.error('Error in handleSubmit:', err);
      const error = err as { response?: { data?: { error?: string; errors?: Array<{ msg: string }> } } };
      if (error.response?.data?.errors) {
        setError(error.response.data.errors.map(e => e.msg).join(', '));
      } else {
        setError(error.response?.data?.error || 'Failed to update profile');
      }
    }
  };

  const handleDeletePicture = async () => {
    if (window.confirm('Are you sure you want to delete your profile picture?')) {
      try {
        await deletePictureMutation.mutateAsync();
      } catch {
        setError('Failed to delete picture');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Edit Profile</h1>
            <Link
              to="/profile"
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Cancel
            </Link>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            Update your profile information and preferences.
          </p>
        </div>

        <div className="bg-white shadow-sm rounded-lg">
          <form onSubmit={handleSubmit} className="space-y-6 p-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Picture */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Profile Picture
              </label>
              <div className="flex items-center space-x-6">
                <div className="flex-shrink-0">
                  {picturePreview ? (
                    <img
                      className="h-24 w-24 rounded-full object-cover border-2 border-gray-300"
                      src={picturePreview}
                      alt="Profile preview"
                    />
                  ) : (
                    <div className="h-24 w-24 rounded-full bg-gray-300 flex items-center justify-center border-2 border-gray-300">
                      <svg className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePictureChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-red-50 file:text-red-700 hover:file:bg-red-100"
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    PNG, JPG up to 5MB
                  </p>
                  {picturePreview && (
                    <button
                      type="button"
                      onClick={handleDeletePicture}
                      className="mt-2 text-sm text-red-600 hover:text-red-800"
                    >
                      Remove picture
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  required
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  required
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Username
              </label>
              <input
                type="text"
                id="username"
                required
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>

            {/* Location */}
            <div>
              <label htmlFor="locationId" className="block text-sm font-medium text-gray-700">
                Location
              </label>
              <select
                id="locationId"
                required
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm"
                value={formData.locationId}
                onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
              >
                <option value="">Select a location</option>
                {locationsLoading ? (
                  <option>Loading locations...</option>
                ) : locationsError ? (
                  <option>Error loading locations</option>
                ) : (
                  locations?.map((location) => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* About Me */}
            <div>
              <label htmlFor="aboutMe" className="block text-sm font-medium text-gray-700">
                About Me
              </label>
              <textarea
                id="aboutMe"
                rows={4}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm"
                placeholder="Tell others about yourself..."
                value={formData.aboutMe}
                onChange={(e) => setFormData({ ...formData, aboutMe: e.target.value })}
              />
              <p className="mt-2 text-sm text-gray-500">
                Write a brief description about yourself. This will be shown on your profile.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-3">
              <Link
                to="/profile"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={updateProfileMutation.isPending || uploadPictureMutation.isPending}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updateProfileMutation.isPending || uploadPictureMutation.isPending ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
