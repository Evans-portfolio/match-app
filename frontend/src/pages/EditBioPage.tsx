import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '../services/user.service';
import { FaGlobe } from 'react-icons/fa';

export function EditBioPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: user, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => userService.getMyProfile(),
  });

  const [formData, setFormData] = useState({
    interests: [] as string[],
    hobbies: [] as string[],
    musicGenres: [] as string[],
    foodPreferences: [] as string[],
    travelStyle: '' as string,
    lookingForInterests: [] as string[],
    lookingForHobbies: [] as string[],
    lookingForMusicGenres: [] as string[],
    lookingForFoodPreferences: [] as string[],
    lookingForTravelStyle: '' as string,
    maxDistance: null as number | null,
    interestsWeight: 5,
    hobbiesWeight: 5,
    musicGenresWeight: 5,
    foodPreferencesWeight: 5,
    travelStyleWeight: 5,
  });

  const [newTag, setNewTag] = useState({
    interests: '',
    hobbies: '',
    musicGenres: '',
    foodPreferences: '',
    lookingForInterests: '',
    lookingForHobbies: '',
    lookingForMusicGenres: '',
    lookingForFoodPreferences: '',
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.bio) {
      setFormData({
        interests: user.bio.interests || [],
        hobbies: user.bio.hobbies || [],
        musicGenres: user.bio.musicGenres || [],
        foodPreferences: user.bio.foodPreferences || [],
        travelStyle: user.bio.travelStyle || '',
        lookingForInterests: user.bio.lookingForInterests || [],
        lookingForHobbies: user.bio.lookingForHobbies || [],
        lookingForMusicGenres: user.bio.lookingForMusicGenres || [],
        lookingForFoodPreferences: user.bio.lookingForFoodPreferences || [],
        lookingForTravelStyle: user.bio.lookingForTravelStyle || '',
        maxDistance: user.bio.maxDistance || null,
        interestsWeight: user.bio.interestsWeight ?? 5,
        hobbiesWeight: user.bio.hobbiesWeight ?? 5,
        musicGenresWeight: user.bio.musicGenresWeight ?? 5,
        foodPreferencesWeight: user.bio.foodPreferencesWeight ?? 5,
        travelStyleWeight: user.bio.travelStyleWeight ?? 5,
      });
    }
  }, [user]);

  const updateBioMutation = useMutation({
    mutationFn: (data: typeof formData) => {
      const bioData: any = {
        ...data,
        travelStyle: data.travelStyle || null,
        lookingForTravelStyle: data.lookingForTravelStyle || null,
      };

      // Only include maxDistance if it has a value (for city-based matching)
      if (!data.maxDistance) {
        delete bioData.maxDistance;
      }

      return userService.updateBio(bioData);
    },
    onSuccess: async () => {
      // Refetch profile data to get fresh data from server
      await queryClient.refetchQueries({ queryKey: ['profile'] });
      navigate('/profile');
    },
  });

  const addTag = (category: keyof typeof newTag) => {
    const tag = newTag[category].trim();
    if (tag && !formData[category].includes(tag)) {
      setFormData({
        ...formData,
        [category]: [...formData[category], tag],
      });
      setNewTag({ ...newTag, [category]: '' });
    }
  };

  const removeTag = (category: keyof typeof newTag, tag: string) => {
    setFormData({
      ...formData,
      [category]: formData[category].filter(t => t !== tag),
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await updateBioMutation.mutateAsync(formData);
    } catch (err) {
      const error = err as { response?: { data?: { error?: string; errors?: Array<{ msg: string }> } } };
      if (error.response?.data?.errors) {
        setError(error.response.data.errors.map(e => e.msg).join(', '));
      } else {
        setError(error.response?.data?.error || 'Failed to update bio');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="text-2xl font-bold text-blue-600">
              Match-Me
            </Link>
            <Link to="/profile" className="text-gray-600 hover:text-gray-900">
              Cancel
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Edit Bio</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Interests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Interests
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newTag.interests}
                  onChange={(e) => setNewTag({ ...newTag, interests: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('interests'))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add interest and press Enter"
                />
                <button
                  type="button"
                  onClick={() => addTag('interests')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.interests.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm flex items-center"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag('interests', tag)}
                      className="ml-2 text-blue-900 hover:text-blue-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Hobbies */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hobbies
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newTag.hobbies}
                  onChange={(e) => setNewTag({ ...newTag, hobbies: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('hobbies'))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add hobby and press Enter"
                />
                <button
                  type="button"
                  onClick={() => addTag('hobbies')}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.hobbies.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm flex items-center"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag('hobbies', tag)}
                      className="ml-2 text-purple-900 hover:text-purple-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Music Genres */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Music Genres
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newTag.musicGenres}
                  onChange={(e) => setNewTag({ ...newTag, musicGenres: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('musicGenres'))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add music genre and press Enter"
                />
                <button
                  type="button"
                  onClick={() => addTag('musicGenres')}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.musicGenres.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm flex items-center"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag('musicGenres', tag)}
                      className="ml-2 text-green-900 hover:text-green-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Food Preferences */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Food Preferences
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newTag.foodPreferences}
                  onChange={(e) => setNewTag({ ...newTag, foodPreferences: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('foodPreferences'))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add food preference and press Enter"
                />
                <button
                  type="button"
                  onClick={() => addTag('foodPreferences')}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.foodPreferences.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm flex items-center"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag('foodPreferences', tag)}
                      className="ml-2 text-yellow-900 hover:text-yellow-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Travel Style */}
            <div>
              <label htmlFor="travelStyle" className="block text-sm font-medium text-gray-700 mb-2">
                Travel Style
              </label>
              <input
                type="text"
                id="travelStyle"
                value={formData.travelStyle}
                onChange={(e) => setFormData({ ...formData, travelStyle: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., adventurous, relaxed, cultural"
              />
            </div>

            {/* Divider */}
            <div className="border-t-2 border-gray-200 pt-6 mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                What I'm Looking For 🔍
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                Specify what characteristics you're seeking in connections. These preferences will boost your match scores.
              </p>
            </div>

            {/* Looking For Interests */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Looking For: Interests
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newTag.lookingForInterests}
                  onChange={(e) => setNewTag({ ...newTag, lookingForInterests: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('lookingForInterests'))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="What interests are you looking for?"
                />
                <button
                  type="button"
                  onClick={() => addTag('lookingForInterests')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.lookingForInterests.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-full text-sm flex items-center"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag('lookingForInterests', tag)}
                      className="ml-2 text-blue-900 hover:text-blue-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Looking For Hobbies */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Looking For: Hobbies
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newTag.lookingForHobbies}
                  onChange={(e) => setNewTag({ ...newTag, lookingForHobbies: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('lookingForHobbies'))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="What hobbies are you looking for?"
                />
                <button
                  type="button"
                  onClick={() => addTag('lookingForHobbies')}
                  className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.lookingForHobbies.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-purple-50 border border-purple-200 text-purple-700 rounded-full text-sm flex items-center"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag('lookingForHobbies', tag)}
                      className="ml-2 text-purple-900 hover:text-purple-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Looking For Music Genres */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Looking For: Music Genres
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newTag.lookingForMusicGenres}
                  onChange={(e) => setNewTag({ ...newTag, lookingForMusicGenres: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('lookingForMusicGenres'))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="What music genres are you looking for?"
                />
                <button
                  type="button"
                  onClick={() => addTag('lookingForMusicGenres')}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.lookingForMusicGenres.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-50 border border-green-200 text-green-700 rounded-full text-sm flex items-center"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag('lookingForMusicGenres', tag)}
                      className="ml-2 text-green-900 hover:text-green-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Looking For Food Preferences */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Looking For: Food Preferences
              </label>
              <div className="flex space-x-2 mb-2">
                <input
                  type="text"
                  value={newTag.lookingForFoodPreferences}
                  onChange={(e) => setNewTag({ ...newTag, lookingForFoodPreferences: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag('lookingForFoodPreferences'))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="What food preferences are you looking for?"
                />
                <button
                  type="button"
                  onClick={() => addTag('lookingForFoodPreferences')}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.lookingForFoodPreferences.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-full text-sm flex items-center"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag('lookingForFoodPreferences', tag)}
                      className="ml-2 text-yellow-900 hover:text-yellow-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Looking For Travel Style */}
            <div>
              <label htmlFor="lookingForTravelStyle" className="block text-sm font-medium text-gray-700 mb-2">
                Looking For: Travel Style
              </label>
              <input
                type="text"
                id="lookingForTravelStyle"
                value={formData.lookingForTravelStyle}
                onChange={(e) => setFormData({ ...formData, lookingForTravelStyle: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., adventurous, relaxed, cultural"
              />
            </div>

            {/* Max Distance - Proximity Filter (Requirement #50) */}
            <div>
              <label htmlFor="maxDistance" className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                Maximum Distance (km) <FaGlobe className="ml-2" />
              </label>
              <p className="text-xs text-gray-500 mb-2">
                Leave empty for city-based matching, or set a radius for proximity-based filtering
              </p>
              <input
                type="number"
                id="maxDistance"
                value={formData.maxDistance || ''}
                onChange={(e) => setFormData({ ...formData, maxDistance: e.target.value ? parseInt(e.target.value) : null })}
                min="1"
                max="10000"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. 50 (leave blank for city-based)"
              />
              {formData.maxDistance && (
                <p className="text-sm text-gray-600 mt-1">
                  You'll see recommendations within {formData.maxDistance} km from your location
                </p>
              )}
            </div>

            {/* Preference Weights Section */}
            <div className="border-t pt-6 mt-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Preference Weights</h2>
              <p className="text-sm text-gray-600 mb-4">
                Customize how important each category is for your matches (1 = Low importance, 10 = Very important)
              </p>

              {/* Interests Weight */}
              <div className="mb-4">
                <label htmlFor="interestsWeight" className="block text-sm font-medium text-gray-700 mb-2">
                  Interests Importance: <span className="text-blue-600 font-semibold">{formData.interestsWeight}/10</span>
                </label>
                <input
                  type="range"
                  id="interestsWeight"
                  min="1"
                  max="10"
                  value={formData.interestsWeight}
                  onChange={(e) => setFormData({ ...formData, interestsWeight: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                </div>
              </div>

              {/* Hobbies Weight */}
              <div className="mb-4">
                <label htmlFor="hobbiesWeight" className="block text-sm font-medium text-gray-700 mb-2">
                  Hobbies Importance: <span className="text-blue-600 font-semibold">{formData.hobbiesWeight}/10</span>
                </label>
                <input
                  type="range"
                  id="hobbiesWeight"
                  min="1"
                  max="10"
                  value={formData.hobbiesWeight}
                  onChange={(e) => setFormData({ ...formData, hobbiesWeight: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                </div>
              </div>

              {/* Music Genres Weight */}
              <div className="mb-4">
                <label htmlFor="musicGenresWeight" className="block text-sm font-medium text-gray-700 mb-2">
                  Music Genres Importance: <span className="text-blue-600 font-semibold">{formData.musicGenresWeight}/10</span>
                </label>
                <input
                  type="range"
                  id="musicGenresWeight"
                  min="1"
                  max="10"
                  value={formData.musicGenresWeight}
                  onChange={(e) => setFormData({ ...formData, musicGenresWeight: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                </div>
              </div>

              {/* Food Preferences Weight */}
              <div className="mb-4">
                <label htmlFor="foodPreferencesWeight" className="block text-sm font-medium text-gray-700 mb-2">
                  Food Preferences Importance: <span className="text-blue-600 font-semibold">{formData.foodPreferencesWeight}/10</span>
                </label>
                <input
                  type="range"
                  id="foodPreferencesWeight"
                  min="1"
                  max="10"
                  value={formData.foodPreferencesWeight}
                  onChange={(e) => setFormData({ ...formData, foodPreferencesWeight: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                </div>
              </div>

              {/* Travel Style Weight */}
              <div className="mb-4">
                <label htmlFor="travelStyleWeight" className="block text-sm font-medium text-gray-700 mb-2">
                  Travel Style Importance: <span className="text-blue-600 font-semibold">{formData.travelStyleWeight}/10</span>
                </label>
                <input
                  type="range"
                  id="travelStyleWeight"
                  min="1"
                  max="10"
                  value={formData.travelStyleWeight}
                  onChange={(e) => setFormData({ ...formData, travelStyleWeight: parseInt(e.target.value) })}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low</span>
                  <span>Medium</span>
                  <span>High</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                {error}
              </div>
            )}

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={updateBioMutation.isPending}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {updateBioMutation.isPending ? 'Saving...' : 'Save Bio'}
              </button>
              <Link
                to="/profile"
                className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 transition-colors text-center"
              >
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
