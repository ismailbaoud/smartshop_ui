import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import clientService from '../../services/clientService';
import { ClientRequest, ClientResponse } from '../../types/client';

// State interface
interface ClientState {
  clients: ClientResponse[];
  selectedClient: ClientResponse | null;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

// Initial state
const initialState: ClientState = {
  clients: [],
  selectedClient: null,
  loading: false,
  error: null,
  successMessage: null,
};

// Async thunks

/**
 * Fetch all clients
 */
export const fetchClients = createAsyncThunk(
  'clients/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const clients = await clientService.getAllClients();
      return clients;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch clients'
      );
    }
  }
);

/**
 * Fetch single client by ID
 */
export const fetchClientById = createAsyncThunk(
  'clients/fetchById',
  async (id: number, { rejectWithValue }) => {
    try {
      const client = await clientService.getClientById(id);
      return client;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to fetch client'
      );
    }
  }
);

/**
 * Create a new client
 */
export const createClient = createAsyncThunk(
  'clients/create',
  async (clientData: ClientRequest, { rejectWithValue }) => {
    try {
      const client = await clientService.createClient(clientData);
      return client;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to create client'
      );
    }
  }
);

/**
 * Update an existing client
 */
export const updateClient = createAsyncThunk(
  'clients/update',
  async ({ id, data }: { id: number; data: ClientRequest }, { rejectWithValue }) => {
    try {
      const client = await clientService.updateClient(id, data);
      return client;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to update client'
      );
    }
  }
);

/**
 * Delete a client
 */
export const deleteClient = createAsyncThunk(
  'clients/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await clientService.deleteClient(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to delete client'
      );
    }
  }
);

// Slice
const clientSlice = createSlice({
  name: 'clients',
  initialState,
  reducers: {
    clearSelectedClient: (state) => {
      state.selectedClient = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    clearMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all clients
    builder
      .addCase(fetchClients.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClients.fulfilled, (state, action: PayloadAction<ClientResponse[]>) => {
        state.loading = false;
        state.clients = action.payload;
        state.error = null;
      })
      .addCase(fetchClients.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch client by ID
    builder
      .addCase(fetchClientById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClientById.fulfilled, (state, action: PayloadAction<ClientResponse>) => {
        state.loading = false;
        state.selectedClient = action.payload;
        state.error = null;
      })
      .addCase(fetchClientById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create client
    builder
      .addCase(createClient.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createClient.fulfilled, (state, action: PayloadAction<ClientResponse>) => {
        state.loading = false;
        state.clients.push(action.payload);
        state.successMessage = 'Client created successfully';
        state.error = null;
      })
      .addCase(createClient.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update client
    builder
      .addCase(updateClient.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateClient.fulfilled, (state, action: PayloadAction<ClientResponse>) => {
        state.loading = false;
        const index = state.clients.findIndex((c) => c.id === action.payload.id);
        if (index !== -1) {
          state.clients[index] = action.payload;
        }
        state.selectedClient = action.payload;
        state.successMessage = 'Client updated successfully';
        state.error = null;
      })
      .addCase(updateClient.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Delete client
    builder
      .addCase(deleteClient.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(deleteClient.fulfilled, (state, action: PayloadAction<number>) => {
        state.loading = false;
        state.clients = state.clients.filter((c) => c.id !== action.payload);
        state.successMessage = 'Client deleted successfully';
        state.error = null;
      })
      .addCase(deleteClient.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSelectedClient, clearError, clearSuccessMessage, clearMessages } =
  clientSlice.actions;

export default clientSlice.reducer;
