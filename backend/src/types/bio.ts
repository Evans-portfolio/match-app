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

export interface PreferenceWeights {
  interestsWeight: number;         // 1-10 scale
  hobbiesWeight: number;           // 1-10 scale
  musicGenresWeight: number;       // 1-10 scale
  foodPreferencesWeight: number;   // 1-10 scale
  travelStyleWeight: number;       // 1-10 scale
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
  interestsWeight?: number;
  hobbiesWeight?: number;
  musicGenresWeight?: number;
  foodPreferencesWeight?: number;
  travelStyleWeight?: number;
}