// Payment Redux Slice - State management for payments

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import paymentService from '../../services/paymentService';
import { PaymentRequest, PaymentResponse, PaymentStatusRequest } from '../../types/payment';

interface PaymentState {
  payments: PaymentResponse[];
  currentPayment: PaymentResponse | null;
  loading: boolean;
  error: string | null;
  success: string | null;
}

const initialState: PaymentState = {
  payments: [],
  currentPayment: null,
  loading: false,
  error: null,
  success: null,
};

// Async thunks
export const fetchPaymentsByOrder = createAsyncThunk(
  'payments/fetchByOrder',
  async (orderId: number, { rejectWithValue }) => {
    try {
      const payments = await paymentService.getPaymentsByOrder(orderId);
      return payments;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch payments');
    }
  }
);

export const createPayment = createAsyncThunk(
  'payments/create',
  async (
    { orderId, paymentData }: { orderId: number; paymentData: PaymentRequest },
    { rejectWithValue }
  ) => {
    try {
      const payment = await paymentService.createPayment(orderId, paymentData);
      return payment;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create payment');
    }
  }
);

export const updatePaymentStatus = createAsyncThunk(
  'payments/updateStatus',
  async (
    {
      orderId,
      paymentId,
      statusData,
    }: {
      orderId: number;
      paymentId: number;
      statusData: PaymentStatusRequest;
    },
    { rejectWithValue }
  ) => {
    try {
      const payment = await paymentService.updatePaymentStatus(orderId, paymentId, statusData);
      return payment;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to update payment status');
    }
  }
);

// Slice
const paymentSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = null;
    },
    clearPayments: (state) => {
      state.payments = [];
    },
    clearCurrentPayment: (state) => {
      state.currentPayment = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch payments by order
    builder
      .addCase(fetchPaymentsByOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchPaymentsByOrder.fulfilled,
        (state, action: PayloadAction<PaymentResponse[]>) => {
          state.loading = false;
          state.payments = action.payload;
          state.error = null;
        }
      )
      .addCase(fetchPaymentsByOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create payment
    builder
      .addCase(createPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(createPayment.fulfilled, (state, action: PayloadAction<PaymentResponse>) => {
        state.loading = false;
        state.currentPayment = action.payload;
        state.payments.push(action.payload);
        state.success = 'Payment created successfully';
        state.error = null;
      })
      .addCase(createPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = null;
      });

    // Update payment status
    builder
      .addCase(updatePaymentStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePaymentStatus.fulfilled, (state, action: PayloadAction<PaymentResponse>) => {
        state.loading = false;
        state.currentPayment = action.payload;
        const index = state.payments.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.payments[index] = action.payload;
        }
        state.success = 'Payment status updated successfully';
        state.error = null;
      })
      .addCase(updatePaymentStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearSuccess, clearPayments, clearCurrentPayment } =
  paymentSlice.actions;
export default paymentSlice.reducer;
