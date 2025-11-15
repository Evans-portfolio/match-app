import { api } from './api';
import type { User } from '../types';

export interface Recommendation {
  userId: string;
  matchScore?: number;
  user?: User;
}

export const recommendationService = {
  // Get recommendation IDs from backend (returns array of IDs per task.md #33)
  async getRecommendations(): Promise<string[]> {
    const response = await api.get<string[]>('/recommendations');
    return response.data;
  },

  // Dismiss a recommendation
  async dismissRecommendation(userId: string): Promise<void> {
    await api.post(`/recommendations/${userId}/dismiss`);
  },
};
