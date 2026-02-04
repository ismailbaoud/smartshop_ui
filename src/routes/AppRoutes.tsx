// Main Routing Configuration for SmartShop Application

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ROUTES } from "../constants/routes";
import { Role } from "../types/enums";

// Route Guards
import PrivateRoute from "./PrivateRoute";
import RoleRoute from "./RoleRoute";

// Auth Components
import LoginForm from "../components/auth/LoginForm";
import RegisterForm from "../components/auth/RegisterForm";

// Pages
import Dashboard from "../pages/Dashboard";
import { AdminDashboard } from "../pages/admin";
import Unauthorized from "../pages/Unauthorized";
import {
  ClientsPage,
  ClientDetailPage,
  CreateClientPage,
  EditClientPage,
} from "../pages/clients";
import {
  ProductsPage,
  ProductDetailPage,
  CreateProductPage,
  EditProductPage,
} from "../pages/products";
import {
  ClientDashboard,
  ClientProfile,
  ClientShop,
  ClientOrders,
  ClientOrderDetail,
} from "../pages/client";
import { OrdersPage, CreateOrderPage, OrderDetailPage } from "../pages/orders";
import { PaymentsPage } from "../pages/payments";
import { PromosPage } from "../pages/promos";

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

        {/* Admin Dashboard - Admin Only */}
        <Route
          path="/admin"
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <AdminDashboard />
            </RoleRoute>
          }
        />

        {/* Admin Routes - Client Management */}
        <Route
          path={ROUTES.CLIENTS}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <ClientsPage />
            </RoleRoute>
          }
        />

        {/* Must come before CLIENT_DETAIL to avoid matching /new as :id */}
        <Route
          path={ROUTES.CLIENT_CREATE}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <CreateClientPage />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.CLIENT_EDIT}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <EditClientPage />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.CLIENT_DETAIL}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <ClientDetailPage />
            </RoleRoute>
          }
        />

        {/* Product Management Routes */}
        <Route
          path={ROUTES.PRODUCTS}
          element={
            <PrivateRoute>
              <ProductsPage />
            </PrivateRoute>
          }
        />

        <Route
          path={ROUTES.PRODUCT_CREATE}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <CreateProductPage />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.PRODUCT_EDIT}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <EditProductPage />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.PRODUCT_DETAIL}
          element={
            <PrivateRoute>
              <ProductDetailPage />
            </PrivateRoute>
          }
        />

        <Route
          path={ROUTES.PROMO_CREATE}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <PromosPage />
            </RoleRoute>
          }
        />

        {/* Client User Routes - CLIENT role only */}
        <Route
          path={ROUTES.CLIENT_DASHBOARD}
          element={
            <RoleRoute allowedRoles={[Role.CLIENT]}>
              <ClientDashboard />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.CLIENT_PROFILE}
          element={
            <RoleRoute allowedRoles={[Role.CLIENT]}>
              <ClientProfile />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.CLIENT_SHOP}
          element={
            <RoleRoute allowedRoles={[Role.CLIENT]}>
              <ClientShop />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.CLIENT_ORDERS}
          element={
            <RoleRoute allowedRoles={[Role.CLIENT]}>
              <ClientOrders />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.CLIENT_ORDER_DETAIL}
          element={
            <RoleRoute allowedRoles={[Role.CLIENT]}>
              <ClientOrderDetail />
            </RoleRoute>
          }
        />

        {/* Orders Routes - Admin only for management */}
        <Route
          path={ROUTES.ORDERS}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <OrdersPage />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.ORDER_CREATE}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <CreateOrderPage />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.ORDER_DETAIL}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <OrderDetailPage />
            </RoleRoute>
          }
        />

        {/* Payments Routes - Admin only */}
        <Route
          path={ROUTES.PAYMENTS}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <PaymentsPage />
            </RoleRoute>
          }
        />

        {/* Promos Routes - Admin only */}
        <Route
          path={ROUTES.PROMOS}
          element={
            <RoleRoute allowedRoles={[Role.ADMIN]}>
              <PromosPage />
            </RoleRoute>
          }
        />

        {/* Alias route: /my-orders redirects to /client/orders */}
        <Route
          path={ROUTES.MY_ORDERS}
          element={<Navigate to={ROUTES.CLIENT_ORDERS} replace />}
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
