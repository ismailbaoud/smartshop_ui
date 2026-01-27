// Main Routing Configuration for SmartShop Application

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { Role } from '../types/enums';

// Route Guards
import PrivateRoute from './PrivateRoute';
import RoleRoute from './RoleRoute';

// Auth Components
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';

// Pages
import Dashboard from '../pages/Dashboard';
import Unauthorized from '../pages/Unauthorized';

const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path={ROUTES.LOGIN} element={<LoginForm />} />
        <Route path={ROUTES.REGISTER} element={<RegisterForm />} />

        {/* Protected Routes - Require Authentication */}
        <Route
          path={ROUTES.DASHBOARD}
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        {/* Admin Only Routes */}
        <Route
          path={ROUTES.CLIENTS}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <div>Clients Page (Coming Soon)</div>
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.PRODUCT_CREATE}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <div>Create Product Page (Coming Soon)</div>
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.PROMO_CREATE}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <div>Create Promo Page (Coming Soon)</div>
            </RoleRoute>
          }
        />

        {/* Routes accessible by both ADMIN and CLIENT */}
        <Route
          path={ROUTES.PRODUCTS}
          element={
            <PrivateRoute>
              <div>Products Page (Coming Soon)</div>
            </PrivateRoute>
          }
        />

        <Route
          path={ROUTES.ORDERS}
          element={
            <PrivateRoute>
              <div>Orders Page (Coming Soon)</div>
            </PrivateRoute>
          }
        />

        {/* Error Routes */}
        <Route path={ROUTES.UNAUTHORIZED} element={<Unauthorized />} />

        {/* Default Route - Redirect to Dashboard or Login */}
        <Route
          path={ROUTES.HOME}
          element={<Navigate to={ROUTES.DASHBOARD} replace />}
        />

        {/* 404 Not Found - Redirect to Dashboard */}
        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
