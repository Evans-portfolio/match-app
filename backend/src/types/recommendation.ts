// Recommendation Types
export interface Recommendation {
  userId: string;
  score: number;
}

export interface RecommendationResponse {
  ids: string[];
}