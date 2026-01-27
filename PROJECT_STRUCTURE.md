# SmartShop Frontend - Project Structure

## 📁 Directory Structure

```
smartshop-ui/
├── public/                     # Static assets
├── src/
│   ├── components/             # React components
│   │   ├── auth/              # Authentication components (Login, Register)
│   │   ├── layout/            # Layout components (Header, Sidebar, Footer)
│   │   └── common/            # Reusable components (Button, Input, Modal, etc.)
│   │
│   ├── pages/                 # Page components (route views)
│   │   ├── clients/           # Client management pages
│   │   ├── products/          # Product management pages
│   │   ├── orders/            # Order management pages
│   │   ├── payments/          # Payment pages
│   │   └── promos/            # Promo code pages
│   │
│   ├── services/              # API services
│   │   ├── api.ts            # Axios configuration & interceptors
│   │   ├── authService.ts    # Authentication API calls
│   │   ├── clientService.ts  # Client API calls
│   │   ├── productService.ts # Product API calls
│   │   ├── orderService.ts   # Order API calls
│   │   ├── paymentService.ts # Payment API calls
│   │   └── promoService.ts   # Promo code API calls
│   │
│   ├── store/                 # Redux store
│   │   ├── slices/           # Redux slices
│   │   │   ├── authSlice.ts
│   │   │   ├── clientSlice.ts
│   │   │   ├── productSlice.ts
│   │   │   ├── orderSlice.ts
│   │   │   └── cartSlice.ts
│   │   └── store.ts          # Store configuration
│   │
│   ├── types/                 # TypeScript type definitions
│   │   ├── auth.types.ts
│   │   ├── client.types.ts
│   │   ├── product.types.ts
│   │   ├── order.types.ts
│   │   ├── payment.types.ts
│   │   ├── promo.types.ts
│   │   └── enums.ts
│   │
│   ├── hooks/                 # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useRole.ts
│   │   └── useApi.ts
│   │
│   ├── routes/                # Routing configuration
│   │   ├── AppRoutes.tsx     # Main routing component
│   │   ├── PrivateRoute.tsx  # Protected route wrapper
│   │   └── RoleRoute.tsx     # Role-based route wrapper
│   │
│   ├── utils/                 # Utility functions
│   │   ├── formatters.ts     # Date, currency formatters
│   │   ├── validators.ts     # Validation helpers
│   │   └── calculations.ts   # Business logic calculations
│   │
│   ├── constants/             # Constants and configuration
│   │   ├── routes.ts         # Route paths
│   │   ├── api.ts            # API endpoints
│   │   └── enums.ts          # Enum constants
│   │
│   ├── styles/                # Global styles
│   │   ├── variables.css     # CSS variables
│   │   └── global.css        # Global styles
│   │
│   ├── App.tsx               # Main App component
│   ├── App.css               # App styles
│   ├── index.tsx             # Entry point
│   └── index.css             # Global index styles
│
├── cypress/                   # E2E tests
│   ├── e2e/                  # Test specs
│   ├── fixtures/             # Test data
│   └── support/              # Support files
│
├── .env                       # Environment variables
├── .env.example              # Example env file
├── package.json              # Dependencies
├── tsconfig.json             # TypeScript config
└── README.md                 # Project documentation
```

## 🎯 Component Organization

### **Components** (`src/components/`)
Reusable UI components organized by feature

### **Pages** (`src/pages/`)
Top-level page components that correspond to routes

### **Services** (`src/services/`)
API integration layer - all HTTP requests

### **Store** (`src/store/`)
Redux Toolkit state management

### **Types** (`src/types/`)
TypeScript interfaces and types matching backend DTOs

### **Routes** (`src/routes/`)
Routing configuration with guards and protection

### **Hooks** (`src/hooks/`)
Custom React hooks for shared logic

### **Utils** (`src/utils/`)
Helper functions and utilities

### **Constants** (`src/constants/`)
Application-wide constants

## 📋 Naming Conventions

- **Components**: PascalCase (e.g., `LoginForm.tsx`)
- **Services**: camelCase (e.g., `authService.ts`)
- **Types**: PascalCase with `.types.ts` suffix (e.g., `User` in `auth.types.ts`)
- **Hooks**: camelCase with `use` prefix (e.g., `useAuth.ts`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)

## 🔑 Key Files

- **`src/services/api.ts`**: Axios instance with interceptors
- **`src/store/store.ts`**: Redux store configuration
- **`src/routes/AppRoutes.tsx`**: Main routing setup
- **`src/types/enums.ts`**: Enums matching backend
- **`src/App.tsx`**: Root component

## 🚀 Development Workflow

1. Define types in `src/types/`
2. Create API services in `src/services/`
3. Build Redux slices in `src/store/slices/`
4. Create components in `src/components/`
5. Build pages in `src/pages/`
6. Configure routes in `src/routes/`
7. Write tests for each layer