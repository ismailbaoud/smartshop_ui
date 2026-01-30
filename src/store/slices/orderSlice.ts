// Order Redux Slice - State management for orders

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import orderService from "../../services/orderService";
import { OrderRequest, OrderResponse } from "../../types/order";

interface OrderState {
  orders: OrderResponse[];
  currentOrder: OrderResponse | null;
  loading: boolean;
  error: string | null;
  success: string | null;
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
  success: null,
};

// Async thunks
export const fetchOrders = createAsyncThunk(
  "orders/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const orders = await orderService.getAllOrders();
      return orders;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch orders");
    }
  },
);

export const fetchOrderById = createAsyncThunk(
  "orders/fetchById",
  async (id: number, { rejectWithValue }) => {
    try {
      const order = await orderService.getOrderById(id);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch order");
    }
  },
);

export const fetchOrdersByClient = createAsyncThunk(
  "orders/fetchByClient",
  async (clientId: number, { rejectWithValue }) => {
    try {
      const orders = await orderService.getOrdersByClient(clientId);
      return orders;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch client orders");
    }
  },
);

export const createOrder = createAsyncThunk(
  "orders/create",
  async (orderData: OrderRequest, { rejectWithValue }) => {
    try {
      const order = await orderService.createOrder(orderData);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to create order");
    }
  },
);

export const confirmOrder = createAsyncThunk(
  "orders/confirm",
  async (id: number, { rejectWithValue }) => {
    try {
      const order = await orderService.confirmOrder(id);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to confirm order");
    }
  },
);

export const cancelOrder = createAsyncThunk(
  "orders/cancel",
  async (id: number, { rejectWithValue }) => {
    try {
      const order = await orderService.cancelOrder(id);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to cancel order");
    }
  },
);

// Slice
const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = null;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all orders
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchOrders.fulfilled,
        (state, action: PayloadAction<OrderResponse[]>) => {
          state.loading = false;
          state.orders = Array.isArray(action.payload) ? action.payload : [];
          state.error = null;
        },
      )
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.orders = [];
        state.error = action.payload as string;
      });

    // Fetch order by ID
    builder
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchOrderById.fulfilled,
        (state, action: PayloadAction<OrderResponse>) => {
          state.loading = false;
          state.currentOrder = action.payload;
          state.error = null;
        },
      )
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch orders by client
    builder
      .addCase(fetchOrdersByClient.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchOrdersByClient.fulfilled,
        (state, action: PayloadAction<OrderResponse[]>) => {
          state.loading = false;
          state.orders = Array.isArray(action.payload) ? action.payload : [];
          state.error = null;
        },
      )
      .addCase(fetchOrdersByClient.rejected, (state, action) => {
        state.loading = false;
        state.orders = [];
        state.error = action.payload as string;
      });

    // Create order
    builder
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(
        createOrder.fulfilled,
        (state, action: PayloadAction<OrderResponse>) => {
          state.loading = false;
          state.currentOrder = action.payload;
          state.orders.unshift(action.payload);
          state.success = "Order created successfully";
          state.error = null;
        },
      )
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = null;
      });

    // Confirm order
    builder
      .addCase(confirmOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        confirmOrder.fulfilled,
        (state, action: PayloadAction<OrderResponse>) => {
          state.loading = false;
          state.currentOrder = action.payload;
          const index = state.orders.findIndex(
            (o) => o.id === action.payload.id,
          );
          if (index !== -1) {
            state.orders[index] = action.payload;
          }
          state.success = "Order confirmed successfully";
          state.error = null;
        },
      )
      .addCase(confirmOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Cancel order
    builder
      .addCase(cancelOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        cancelOrder.fulfilled,
        (state, action: PayloadAction<OrderResponse>) => {
          state.loading = false;
          state.currentOrder = action.payload;
          const index = state.orders.findIndex(
            (o) => o.id === action.payload.id,
          );
          if (index !== -1) {
            state.orders[index] = action.payload;
          }
          state.success = "Order cancelled successfully";
          state.error = null;
        },
      )
      .addCase(cancelOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearSuccess, clearCurrentOrder } =
  orderSlice.actions;
export default orderSlice.reducer;
