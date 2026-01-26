// Authentication service for API calls

import api, { handleApiError } from "./api";
import { AUTH_ENDPOINTS } from "../constants/api";
import { LoginRequest, UserRequest, UserResponse } from "../types/auth.types";

/**
 * Login user
 */
export const login = async (
  credentials: LoginRequest,
): Promise<UserResponse> => {
  try {
    const response = await api.post<UserResponse>(
      AUTH_ENDPOINTS.LOGIN,
      credentials,
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Get current authenticated user
 */
export const getCurrentUser = async (): Promise<UserResponse> => {
  try {
    const response = await api.get<UserResponse>(AUTH_ENDPOINTS.ME);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Logout user
 */
export const logout = async (): Promise<string> => {
  try {
    const response = await api.post<string>(AUTH_ENDPOINTS.LOGOUT);
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

/**
 * Register new user
 */
export const register = async (
  userData: UserRequest,
): Promise<UserResponse> => {
  try {
    const response = await api.post<UserResponse>(
      AUTH_ENDPOINTS.REGISTER,
      userData,
    );
    return response.data;
  } catch (error) {
    throw new Error(handleApiError(error));
  }
};

const authService = {
  login,
  logout,
  register,
  getCurrentUser,
};

export default authService;
