// Authentication related types matching backend DTOs

import { Role } from './enums';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface UserRequest {
  userName: string;
  password: string;
  role: Role;
}

export interface UserResponse {
  id: number;
  userName: string;
  role: Role;
  client?: any; // Will be typed properly with Client type later
}

export interface AuthState {
  isAuthenticated: boolean;
  user: UserResponse | null;
  loading: boolean;
  error: string | null;
}
