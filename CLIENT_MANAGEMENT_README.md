# Client Management UI - SmartShop Platform

## Overview

The Client Management module provides a comprehensive interface for administrators to manage client accounts, view statistics, and track loyalty program status. This feature is fully integrated with the SmartShop backend API.

## Features

### 1. Client List View (`/clients`)
- **Comprehensive Table Display**: View all clients with sortable columns
- **Advanced Filtering**:
  - Search by name or email
  - Filter by loyalty level (BASIC, SILVER, GOLD, PLATINIUM)
  - Filter by total spending range
  - Filter by number of orders
- **Real-time Statistics**:
  - Total clients count
  - Total revenue from all clients
  - Total orders placed
- **Sorting**: Click any column header to sort (ascending/descending)
- **Actions**: View, Edit, and Delete buttons for each client

### 2. Client Detail View (`/clients/:id`)
- **Basic Information Card**:
  - Client ID, Name, Email
  - Current loyalty level with visual badge
- **Statistics Cards**:
  - Total orders placed
  - Total amount spent
  - Average order value (automatically calculated)
- **Order History**:
  - First order date
  - Last order date
  - Customer lifetime (days since first order)
  - Days since last activity
- **Loyalty Program Information**:
  - Current loyalty level
  - Level-specific benefits and perks
  - Visual badges with tier colors

### 3. Create Client Form (`/clients/new`)
- **Form Fields**:
  - Name (required, 2-100 characters, letters/spaces/hyphens/apostrophes only)
  - Email (required, valid email format)
  - Password (required, minimum 6 characters)
- **Client-side Validation**: Real-time validation with error messages
- **Server-side Validation**: Backend validation with error handling
- **Success Feedback**: Automatic redirect to client list after creation

### 4. Edit Client Form (`/clients/:id/edit`)
- **Pre-populated Form**: Automatically loads existing client data
- **Form Fields**:
  - Name (editable)
  - Email (editable)
  - Password (optional - leave blank to keep existing password)
- **Client Statistics Display**: Shows read-only stats (orders, spending, loyalty)
- **Form Actions**: Update, Reset, or Cancel
- **Success Feedback**: Automatic redirect after successful update

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Redux Toolkit** for state management
- **React Router v6** for routing
- **React Hook Form** for form validation
- **Axios** for API communication
- **CSS3** for styling (responsive design)

### State Management
- **Redux Slices**: `clientSlice` manages all client state
- **Async Thunks**:
  - `fetchClients` - Get all clients
  - `fetchClientById` - Get single client
  - `createClient` - Create new client
  - `updateClient` - Update existing client
  - `deleteClient` - Delete client
- **State Properties**:
  - `clients`: Array of all clients
  - `selectedClient`: Currently viewed/edited client
  - `loading`: Loading state for async operations
  - `error`: Error messages from API
  - `successMessage`: Success feedback messages

### API Integration
- **Base URL**: `http://localhost:8080/api/clients`
- **Endpoints**:
  - `GET /api/clients` - List all clients (Admin only)
  - `GET /api/clients/:id` - Get client by ID (Admin only)
  - `POST /api/clients` - Create new client (Admin only)
  - `PUT /api/clients/:id` - Update client (Admin only)
  - `DELETE /api/clients/:id` - Delete client (Admin only)

## File Structure

```
src/
├── components/
│   └── clients/
│       ├── ClientList.tsx          # Main list component
│       ├── ClientList.css          # List styles
│       ├── ClientForm.tsx          # Create/Edit form
│       ├── ClientForm.css          # Form styles
│       ├── ClientDetail.tsx        # Detail view
│       ├── ClientDetail.css        # Detail styles
│       └── index.ts                # Barrel exports
├── pages/
│   └── clients/
│       ├── ClientsPage.tsx         # List page wrapper
│       ├── ClientDetailPage.tsx    # Detail page wrapper
│       ├── CreateClientPage.tsx    # Create page wrapper
│       ├── EditClientPage.tsx      # Edit page wrapper
│       └── index.ts                # Barrel exports
├── services/
│   └── clientService.ts            # API service layer
├── store/
│   ├── slices/
│   │   └── clientSlice.ts          # Redux slice
│   ├── store.ts                    # Redux store config
│   └── hooks.ts                    # Typed Redux hooks
├── types/
│   └── client.ts                   # TypeScript types
└── routes/
    └── AppRoutes.tsx               # Route configuration
```

## Components

### ClientList
**Purpose**: Display all clients with filtering and sorting

**Features**:
- Server-side data fetching
- Client-side filtering (no API calls for filters)
- Multi-column sorting
- Inline statistics
- Action buttons (View, Edit, Delete)

**Props**: None (uses Redux state)

### ClientDetail
**Purpose**: Display detailed information about a single client

**Features**:
- Comprehensive client information
- Calculated metrics (average order value, customer lifetime)
- Loyalty program benefits display
- Quick access to Edit and Delete actions

**Props**: None (uses `id` from URL params)

### ClientForm
**Purpose**: Unified form for creating and editing clients

**Props**:
- `mode`: 'create' | 'edit'

**Features**:
- Shared form logic for create/edit
- React Hook Form validation
- Conditional password field (required for create, optional for edit)
- Client stats display in edit mode
- Form reset functionality

## Types & Interfaces

### ClientResponse
```typescript
interface ClientResponse {
  id: number;
  nom: string;
  email: string;
  totalCommandes: number;
  totalDepense: number;
  niveauDeFidelite: NiveauFidelite;
  firstOrderDate: string | null;
  lastOrderDate: string | null;
}
```

### ClientRequest
```typescript
interface ClientRequest {
  nom: string;
  email: string;
  password?: string;
}
```

### NiveauFidelite Enum
```typescript
enum NiveauFidelite {
  BASIC = 'BASIC',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINIUM = 'PLATINIUM'
}
```

## Routing

### Routes
- `/clients` - List all clients (Admin only)
- `/clients/new` - Create new client (Admin only)
- `/clients/:id` - View client details (Admin only)
- `/clients/:id/edit` - Edit client (Admin only)

### Route Guards
- All client routes require **ADMIN** role
- Unauthorized access redirects to `/unauthorized`
- Unauthenticated users redirect to `/login`

## Usage Examples

### Navigate to Client List
```typescript
import { useNavigate } from 'react-router-dom';

const navigate = useNavigate();
navigate('/clients');
```

### Create a New Client
```typescript
import { useAppDispatch } from '../../store/hooks';
import { createClient } from '../../store/slices/clientSlice';

const dispatch = useAppDispatch();

const clientData = {
  nom: 'John Doe',
  email: 'john.doe@example.com',
  password: 'securePassword123'
};

await dispatch(createClient(clientData));
```

### Filter Clients
```typescript
// State for filters
const [filters, setFilters] = useState({
  searchTerm: 'John',
  niveauFidelite: 'GOLD',
  minTotalDepense: 100,
  maxTotalDepense: 5000
});

// Filtering is done client-side in the component
// No additional API calls required
```

## Styling

### Design System
- **Primary Color**: `#007bff` (blue)
- **Success Color**: `#28a745` (green)
- **Warning Color**: `#ffc107` (yellow)
- **Danger Color**: `#dc3545` (red)
- **Gradient**: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`

### Loyalty Badge Colors
- **BASIC**: `#6c757d` (gray)
- **SILVER**: `#c0c0c0` (silver)
- **GOLD**: `#ffd700` (gold)
- **PLATINIUM**: Gradient silver with shadow

### Responsive Breakpoints
- **Desktop**: > 1024px
- **Tablet**: 768px - 1024px
- **Mobile**: < 768px
- **Small Mobile**: < 480px

## Error Handling

### Client-side Validation Errors
- Displayed inline under form fields
- Red border on invalid inputs
- Cleared on user interaction

### API Errors
- Displayed in alert banners at top of page
- Automatically dismissed after 5 seconds
- Error messages from backend are shown verbatim

### Network Errors
- Handled by Axios interceptor
- User-friendly messages displayed
- Automatic retry logic (via Redux thunks)

## Accessibility

- Semantic HTML elements (`<table>`, `<form>`, `<label>`)
- Keyboard navigation support
- Focus management on modals/forms
- ARIA labels where appropriate
- High contrast text and backgrounds
- Screen reader friendly error messages

## Performance Optimizations

1. **Memoization**: `useMemo` for filtered/sorted data
2. **Client-side Filtering**: No API calls for search/filter operations
3. **Debouncing**: Search input changes (could be added)
4. **Lazy Loading**: Components loaded on-demand via React Router
5. **Redux DevTools**: Disabled in production builds

## Testing Recommendations

### Unit Tests
```typescript
// Test Redux slice
describe('clientSlice', () => {
  it('should handle fetchClients.fulfilled', () => {
    // Test state updates
  });
});

// Test components
describe('ClientList', () => {
  it('should render clients table', () => {
    // Test rendering
  });
});
```

### Integration Tests
- Test full create/edit/delete workflows
- Test form validation
- Test API integration with mock server

### E2E Tests (Cypress)
```typescript
describe('Client Management', () => {
  it('should create a new client', () => {
    cy.visit('/clients/new');
    cy.get('#nom').type('Test Client');
    cy.get('#email').type('test@example.com');
    cy.get('#password').type('password123');
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/clients');
  });
});
```

## Future Enhancements

1. **Pagination**: Server-side pagination for large datasets
2. **Export**: Export client list to CSV/Excel
3. **Bulk Actions**: Select multiple clients for bulk operations
4. **Advanced Filters**: Date range filters, custom query builder
5. **Client Profile**: Dedicated profile page with order history
6. **Activity Log**: Track all changes to client records
7. **Email Integration**: Send emails directly from client detail page
8. **Import Clients**: Bulk import from CSV/Excel
9. **Client Segments**: Create and save filter presets
10. **Analytics Dashboard**: Client lifetime value, churn rate, etc.

## Troubleshooting

### Issue: Clients not loading
**Solution**: Check backend server is running on `http://localhost:8080`

### Issue: CORS errors
**Solution**: Verify backend CORS configuration allows `http://localhost:3000`

### Issue: Unauthorized errors
**Solution**: Ensure user is logged in with ADMIN role

### Issue: Form validation not working
**Solution**: Check React Hook Form setup and validation rules

### Issue: Styles not applied
**Solution**: Verify CSS files are imported in component files

## Contributing

When adding new features to client management:
1. Update TypeScript types in `types/client.ts`
2. Add new API methods to `services/clientService.ts`
3. Create async thunks in `store/slices/clientSlice.ts`
4. Build UI components in `components/clients/`
5. Add routes in `routes/AppRoutes.tsx`
6. Update this README with new features

## License

This module is part of the SmartShop Platform. See main project LICENSE for details.

---

**Last Updated**: January 2026  
**Version**: 1.0.0  
**Author**: SmartShop Development Team