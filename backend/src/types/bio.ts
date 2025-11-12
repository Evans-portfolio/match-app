// Bio Data Types
export interface BioData {
  id: string;
  interests: string[];
  hobbies: string[];
  musicGenres: string[];
  foodPreferences: string[];
  travelStyle: string | null;
}

export interface Preferences {
  lookingForInterests: string[];
  lookingForHobbies: string[];
  lookingForMusicGenres: string[];
  lookingForFoodPreferences: string[];
  lookingForTravelStyle: string | null;
}

export interface UpdateBioDTO {
  interests?: string[];
  hobbies?: string[];
  musicGenres?: string[];
  foodPreferences?: string[];
  travelStyle?: string | null;
  lookingForInterests?: string[];
  lookingForHobbies?: string[];
  lookingForMusicGenres?: string[];
  lookingForFoodPreferences?: string[];
  lookingForTravelStyle?: string | null;
}