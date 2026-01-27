// AuthInitializer - Checks authentication status on app load

import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { checkAuth, selectAuthLoading } from '../../store/slices/authSlice';

interface AuthInitializerProps {
  children: React.ReactNode;
}

const AuthInitializer: React.FC<AuthInitializerProps> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>();
  const loading = useSelector(selectAuthLoading);

  useEffect(() => {
    // Check if user is authenticated on app load
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';

    if (isAuthenticated) {
      dispatch(checkAuth());
    }
  }, [dispatch]);

  // Show loading screen while checking authentication
  if (loading && localStorage.getItem('isAuthenticated') === 'true') {
    return (
      <div className="loading-container">
        <div className="spinner-large"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthInitializer;
