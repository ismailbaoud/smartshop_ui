// Custom hook for authentication

import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../store/store";
import {
  loginUser,
  logoutUser,
  registerUser,
  clearError,
  selectAuth,
  selectIsAuthenticated,
  selectUser,
  selectAuthLoading,
  selectAuthError,
} from "../store/slices/authSlice";
import { LoginRequest, UserRequest } from "../types/auth.types";
import { Role } from "../types/enums";

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();

  // Selectors
  const auth = useSelector((state: RootState) => selectAuth(state));
  const isAuthenticated = useSelector((state: RootState) =>
    selectIsAuthenticated(state),
  );
  const user = useSelector((state: RootState) => selectUser(state));
  const loading = useSelector((state: RootState) => selectAuthLoading(state));
  const error = useSelector((state: RootState) => selectAuthError(state));

  // Actions
  const login = async (credentials: LoginRequest) => {
    return dispatch(loginUser(credentials));
  };

  const logout = async () => {
    return dispatch(logoutUser());
  };

  const register = async (userData: UserRequest) => {
    return dispatch(registerUser(userData));
  };

  const registerAdmin = async (userData: UserRequest) => {
    return dispatch(registerUser({ ...userData, role: Role.ADMIN }));
  };

  const clearAuthError = () => {
    dispatch(clearError());
  };

  // Helper methods
  const isAdmin = (): boolean => {
    return user?.role === Role.ADMIN;
  };

  const isClient = (): boolean => {
    return user?.role === Role.CLIENT;
  };

  const hasRole = (role: Role): boolean => {
    return user?.role === role;
  };

  return {
    // State
    auth,
    isAuthenticated,
    user,
    loading,
    error,

    // Actions
    login,
    logout,
    register,
    registerAdmin,
    clearAuthError,

    // Helpers
    isAdmin,
    isClient,
    hasRole,
  };
};

export default useAuth;
