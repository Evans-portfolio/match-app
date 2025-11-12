// User DTOs
export interface UserDTO {
  id: string;
  email: string;
  createdAt: Date;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface RegisterDTO {
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  name: string;
  profilePicture?: string;
}