/**
 * Shared types for the application
 */

// User types
export interface User {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  profile?: Profile;
  bio?: Bio;
  location?: Location;
}

export interface Profile {
  id: string;
  userId: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  aboutMe: string | null;
  profilePicture?: string;
  location: Location | null;
  createdAt: string;
  updatedAt: string;
}

// Response from GET /users/me endpoint
export interface MyProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  username: string | null;
  aboutMe: string | null;
  profilePicture?: string;
  location: Location | null;
  email?: string;
  bio?: Bio;
}

export type Gender = 'MALE' | 'FEMALE' | 'NON_BINARY' | 'OTHER' | 'PREFER_NOT_TO_SAY';

export interface Bio {
  id: string;
  userId: string;
  interests: string[];
  hobbies: string[];
  musicGenres: string[];
  foodPreferences: string[];
  travelStyle: string | null;
  lookingForInterests: string[];
  lookingForHobbies: string[];
  lookingForMusicGenres: string[];
  lookingForFoodPreferences: string[];
  lookingForTravelStyle: string | null;
  maxDistance: number | null;
  // Preference weights (1-10 scale)
  interestsWeight: number;
  hobbiesWeight: number;
  musicGenresWeight: number;
  foodPreferencesWeight: number;
  travelStyleWeight: number;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// Location types
export type LocationType = 'CITY' | 'REGION' | 'COUNTRY';

export interface Location {
  id: string;
  name: string;      // City or region name (e.g., "London")
  country: string;
  type: LocationType;
  latitude: number | null;
  longitude: number | null;
}

// Connection types
export type ConnectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface Connection {
  id: string;
  requesterId: string;
  receiverId: string;
  status: ConnectionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionRequest {
  id: string;
  requesterId: string;
  createdAt: string;
}

export interface ConnectionStatusResponse {
  connected: boolean;
  requestStatus: 'sent' | 'received' | null;
}

// Recommendation types
export interface Recommendation {
  userId: string;
  score: number;
}

// Chat types
export interface Chat {
  id: string;
  participants: User[];
  lastMessage?: {
    id: string;
    senderId: string;
    content: string;
    readAt: string | null;
    createdAt: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  readAt: string | null;
  createdAt: string;
  sender?: User;
}

export interface ChatDetails {
  id: string;
  otherUserId: string;
  lastMessageAt: string | null;
}

// Socket.IO event types
export interface SocketMessage {
  chatId: string;
  messageId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface SocketNotification {
  chatId: string;
  messageId: string;
  senderId: string;
}

export interface TypingEvent {
  chatId: string;
  userId: string;
}

export interface UserStatusEvent {
  userId: string;
  isOnline: boolean;
}

// API Response types
export interface ApiError {
  error: string;
  errors?: Array<{
    msg: string;
    path: string;
    location: string;
  }>;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
}

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  userId: string;
  email: string;
}
