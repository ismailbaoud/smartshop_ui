# SmartShop Frontend - React Application

Modern React frontend application for SmartShop, a B2B IT distribution management system for MicroTech Maroc.

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Features](#features)
- [Authentication](#authentication)
- [Routing](#routing)
- [State Management](#state-management)
- [API Integration](#api-integration)
- [Development](#development)
- [Testing](#testing)
- [Deployment](#deployment)

## 🎯 Overview

SmartShop Frontend is a comprehensive React application that provides a user-friendly interface for managing clients, products, orders, payments, and promotional codes. The application supports two user roles (ADMIN and CLIENT) with role-based access control.

## 🛠️ Tech Stack

- **React 19.2.4** with TypeScript
- **React Router 7.13.0** - Client-side routing
- **Redux Toolkit 2.11.2** - State management
- **Axios 1.13.4** - HTTP client
- **React Hook Form 7.71.1** - Form management
- **Jest & React Testing Library** - Unit testing
- **Cypress 15.9.0** - E2E testing

## 📁 Project Structure

```
smartshop-ui/
├── src/
│   ├── components/          # Reusable React components
│   │   ├── auth/           # Login, Register forms
│   │   ├── layout/         # Layout components (Header, Sidebar, Footer)
│   │   └── common/         # Common UI components (Button, Input, Modal)
│   │
│   ├── pages/              # Page-level components
│   │   ├── clients/        # Client management pages
│   │   ├── products/       # Product management pages
│   │   ├── orders/         # Order management pages
│   │   ├── payments/       # Payment pages
│   │   ├── promos/         # Promo code pages
│   │   ├── Dashboard.tsx   # Main dashboard
│   │   └── Unauthorized.tsx # 403 error page
│   │
│   ├── services/           # API service layer
│   │   ├── api.ts          # Axios configuration
│   │   └── authService.ts  # Authentication API calls
│   │
│   ├── store/              # Redux store
│   │   ├── slices/         # Redux slices
│   │   │   └── authSlice.ts
│   │   └── store.ts        # Store configuration
│   │
│   ├── types/              # TypeScript types
│   │   ├── auth.types.ts   # Auth-related types
│   │   └── enums.ts        # Enums matching backend
│   │
│   ├── hooks/              # Custom React hooks
│   │   └── useAuth.ts      # Authentication hook
│   │
│   ├── routes/             # Routing configuration
│   │   ├── AppRoutes.tsx   # Main routes
│   │   ├── PrivateRoute.tsx # Auth guard
│   │   └── RoleRoute.tsx   # Role-based guard
│   │
│   ├── constants/          # Application constants
│   │   ├── api.ts          # API endpoints
│   │   └── routes.ts       # Route paths
│   │
│   ├── utils/              # Utility functions
│   └── styles/             # Global styles
│
├── public/                 # Static assets
├── cypress/                # E2E tests
├── .env                    # Environment variables
└── package.json            # Dependencies

```

See [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) for detailed structure documentation.

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running on `http://localhost:8080`

### Installation

1. **Clone the repository:**
```bash
cd smartshop_platform/smartshop-ui
```

2. **Install dependencies:**
```bash
npm install
```

3. **Configure environment variables:**
```bash
cp .env.example .env
```

Edit `.env` file:
```env
REACT_APP_API_BASE_URL=http://localhost:8080
```

4. **Start the development server:**
```bash
npm start
```

The application will open at `http://localhost:3000`

## 📜 Available Scripts

### Development
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run unit tests
npm run eject      # Eject from Create React App (irreversible)
```

### Testing
```bash
npm test           # Run tests in watch mode
npm run test:ci    # Run tests once (CI mode)
npm run cypress    # Open Cypress test runner
```

## ✨ Features

### 🔐 Authentication & Authorization
- ✅ **Login/Logout** - Session-based authentication with cookies
- ✅ **Register** - User registration with role selection
- ✅ **Role-based Access** - ADMIN and CLIENT roles
- ✅ **Protected Routes** - Route guards for authenticated access
- ✅ **Session Persistence** - Maintains login state across page refreshes

### 📊 Dashboard
- Role-specific dashboard views
- Quick access to main features
- Welcome message with user info

### 👥 Client Management (ADMIN only)
- View all clients
- Client profile with loyalty level
- Statistics (orders, spending)
- Update client information

### 📦 Product Management
- Browse products (all roles)
- CRUD operations (ADMIN only)
- Stock management
- Soft delete support

### 🛍️ Order Management
- Create multi-product orders
- Order status tracking (PENDING, CONFIRMED, CANCELED)
- Auto-calculation (subtotal, discounts, TVA, total)
- Order history

### 💳 Payment Tracking
- Multiple payment methods (Cash, Check, Bank Transfer)
- Split payments
- Remaining balance tracking
- Payment status monitoring

### 🎟️ Promo Codes (ADMIN only)
- Create promotional codes
- Set discount percentages
- Expiration dates
- Usage tracking

### 🏆 Loyalty System
- 4 Levels: BASIC, SILVER, GOLD, PLATINUM
- Automatic level updates
- Discount benefits display

## 🔒 Authentication

### Session-Based Auth
The application uses session-based authentication with HTTP cookies:

```typescript
// Login example
const { login } = useAuth();

await login({
  username: 'admin@test.com',
  password: 'password123'
});
```

### Protected Routes
```typescript
// Private route (requires authentication)
<PrivateRoute>
  <Dashboard />
</PrivateRoute>

// Role-based route (requires specific role)
<RoleRoute allowedRoles={[Role.ADMIN]}>
  <ClientsPage />
</RoleRoute>
```

## 🛣️ Routing

### Route Configuration

| Route | Access | Description |
|-------|--------|-------------|
| `/login` | Public | Login page |
| `/register` | Public | Registration page |
| `/dashboard` | Private | Main dashboard |
| `/clients` | Admin only | Client management |
| `/products` | Private | Product listing |
| `/products/create` | Admin only | Create product |
| `/orders` | Private | Order management |
| `/payments` | Private | Payment tracking |
| `/promos` | Admin only | Promo code management |
| `/unauthorized` | Public | 403 error page |

### Custom Hooks

```typescript
const { 
  isAuthenticated, 
  user, 
  login, 
  logout, 
  isAdmin, 
  isClient 
} = useAuth();
```

## 🗄️ State Management

### Redux Toolkit
The application uses Redux Toolkit for global state management:

```typescript
// Store structure
{
  auth: {
    isAuthenticated: boolean;
    user: UserResponse | null;
    loading: boolean;
    error: string | null;
  }
  // Other slices will be added here
}
```

### Auth Slice Actions
- `loginUser` - Async thunk for login
- `logoutUser` - Async thunk for logout
- `registerUser` - Async thunk for registration
- `setUser` - Set user manually
- `clearUser` - Clear user data
- `clearError` - Clear error messages

## 🔌 API Integration

### Axios Configuration
All API calls go through a configured Axios instance with:
- Base URL configuration
- Request/response interceptors
- Automatic cookie handling
- Error handling

```typescript
// Example API call
import api from './services/api';

const response = await api.post('/auth/login', credentials);
```

### API Services
- `authService.ts` - Authentication endpoints
- More services will be added for:
  - `clientService.ts`
  - `productService.ts`
  - `orderService.ts`
  - `paymentService.ts`
  - `promoService.ts`

## 💻 Development

### Code Style
- **TypeScript** - Strictly typed
- **Functional Components** - Using React Hooks
- **CSS Modules** - Component-scoped styles
- **Naming Conventions:**
  - Components: PascalCase (e.g., `LoginForm.tsx`)
  - Services: camelCase (e.g., `authService.ts`)
  - Types: PascalCase with `.types.ts` suffix
  - Hooks: camelCase with `use` prefix (e.g., `useAuth.ts`)

### Environment Variables
```env
REACT_APP_API_BASE_URL=http://localhost:8080
```

## 🧪 Testing

### Unit Tests (Jest + React Testing Library)
```bash
npm test
```

### E2E Tests (Cypress)
```bash
npm run cypress:open   # Interactive mode
npm run cypress:run    # Headless mode
```

### Test Coverage
```bash
npm run test:coverage
```

## 📦 Deployment

### Build for Production
```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

### Docker Deployment
```dockerfile
# Dockerfile example
FROM node:16-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🔧 Configuration

### TypeScript Configuration
See `tsconfig.json` for TypeScript compiler options.

### Package Scripts
- `start` - Development server with hot reload
- `build` - Production build
- `test` - Run test suite
- `eject` - Eject from CRA (not recommended)

## 🐛 Troubleshooting

### Common Issues

**Port 3000 already in use:**
```bash
# Change port
PORT=3001 npm start
```

**API connection errors:**
- Ensure backend is running on `http://localhost:8080`
- Check CORS configuration on backend
- Verify `.env` file configuration

**Authentication not persisting:**
- Check that `withCredentials: true` is set in Axios
- Ensure cookies are enabled in browser
- Check backend session configuration

## 📝 API Endpoints Used

### Authentication
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `POST /auth/register` - User registration

### Clients (Admin)
- `GET /api/clients` - Get all clients
- `GET /api/clients/:id` - Get client by ID
- `POST /api/clients` - Create client
- `PUT /api/clients/:id` - Update client

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Orders
- `GET /api/orders` - Get all orders (Admin)
- `GET /api/orders/:clientId` - Get client orders
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/confirm` - Confirm order
- `PUT /api/orders/:id/cancel` - Cancel order

### Payments
- `POST /api/orders/:id/payments` - Create payment

### Promo Codes
- `POST /api/promocodes` - Create promo code
- `POST /api/promocodes/validate` - Validate promo code

## 🤝 Contributing

1. Follow the project structure
2. Write unit tests for new features
3. Use TypeScript strictly
4. Follow naming conventions
5. Document complex logic

## 📄 License

This project is part of the SmartShop platform developed for MicroTech Maroc.

## 👨‍💻 Authors

- **Development Team** - SmartShop Frontend

## 🙏 Acknowledgments

- React Team for the amazing framework
- Redux Team for Redux Toolkit
- Create React App team

---

**Status:** ✅ Authentication Feature Complete

**Next Steps:**
- Implement Client Management UI
- Implement Product Management UI
- Implement Order Management UI
- Implement Payment UI
- Implement Promo Code UI
- Add comprehensive testing
- Deploy to production

For more information, see [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)# smartshop_ui
