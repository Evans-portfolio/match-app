import { api } from './api';
import type { User, Profile, Bio, MyProfile } from '../types';

export const userService = {
  // Get current user's profile
  async getMyProfile(): Promise<MyProfile> {
    const response = await api.get<MyProfile>('/users/me/profile');
    return response.data;
  },

  // Get user by ID (name/picture only - per req #35)
  async getUser(userId: string): Promise<User> {
    const response = await api.get<User>(`/users/${userId}`);
    return response.data;
  },

  // Get user by ID (legacy method - same as getUser)
  async getUserById(userId: string): Promise<User> {
    const response = await api.get<User>(`/users/${userId}`);
    return response.data;
  },

  // Get user profile (about me info - per req #36)
  async getUserProfile(userId: string): Promise<Profile> {
    const response = await api.get<Profile>(`/users/${userId}/profile`);
    return response.data;
  },

  // Get user bio (biographical data - per req #37)
  async getUserBio(userId: string): Promise<Bio> {
    const response = await api.get<Bio>(`/users/${userId}/bio`);
    return response.data;
  },

  // Get complete user profile with bio (for viewing other users)
  async getUserProfileWithBio(userId: string): Promise<MyProfile> {
    const [profile, bio] = await Promise.all([
      this.getUserProfile(userId),
      this.getUserBio(userId).catch(() => null), // Bio is optional
    ]);

    return {
      id: profile.userId,
      firstName: profile.firstName,
      lastName: profile.lastName,
      username: profile.username,
      aboutMe: profile.aboutMe,
      profilePicture: profile.profilePicture,
      location: profile.location,
      bio: bio || undefined,
    };
  },

  // Get locations
  async getLocations(): Promise<Array<{ id: string; name: string; type: string; country: string | null }>> {
    const response = await api.get('/locations');
    return response.data;
  },

  // Update profile
  async updateProfile(data: {
    username?: string;
    firstName?: string;
    lastName?: string;
    aboutMe?: string;
    locationId?: string;
  }): Promise<Profile> {
    const response = await api.put<Profile>('/users/me/profile', data);
    return response.data;
  },

  // Update bio
  async updateBio(data: Partial<Omit<Bio, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<Bio> {
    const response = await api.put<Bio>('/users/me/bio', data);
    return response.data;
  },

  // Upload profile picture
  async uploadProfilePicture(file: File): Promise<{ profilePicture: string }> {
    const formData = new FormData();
    formData.append('profilePicture', file);
    const response = await api.post<{ profilePicture: string }>('/users/me/profile/picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete profile picture
  async deleteProfilePicture(): Promise<void> {
    await api.delete('/users/me/profile/picture');
  },

  // Update location
  async updateLocation(data: {
    city: string;
    country: string;
    latitude: number;
    longitude: number;
  }): Promise<void> {
    await api.put('/users/me/location', data);
  },
};