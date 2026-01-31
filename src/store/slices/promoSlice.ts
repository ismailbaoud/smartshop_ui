// Promo Redux Slice - State management for promo codes

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import promoService from "../../services/promoService";
import { PromoRequest, PromoResponse } from "../../types/promo";

interface PromoState {
  promos: PromoResponse[];
  currentPromo: PromoResponse | null;
  validatedPromo: PromoResponse | null;
  loading: boolean;
  error: string | null;
  success: string | null;
}

const initialState: PromoState = {
  promos: [],
  currentPromo: null,
  validatedPromo: null,
  loading: false,
  error: null,
  success: null,
};

// Async thunks
export const fetchPromos = createAsyncThunk(
  "promos/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const promos = await promoService.getAllPromos();
      return promos;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch promo codes");
    }
  },
);

export const fetchPromoByCode = createAsyncThunk(
  "promos/fetchByCode",
  async (code: string, { rejectWithValue }) => {
    try {
      const promo = await promoService.getPromoByCode(code);
      return promo;
    } catch (error: any) {
      return rejectWithValue(error.message || "Promo code not found");
    }
  },
);

export const createPromo = createAsyncThunk(
  "promos/create",
  async (promoData: PromoRequest, { rejectWithValue }) => {
    try {
      const promo = await promoService.createPromo(promoData);
      return promo;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to create promo code");
    }
  },
);

export const validatePromo = createAsyncThunk(
  "promos/validate",
  async (code: string, { rejectWithValue }) => {
    try {
      const isValid = await promoService.validatePromoCode(code);
      if (isValid) {
        const promo = await promoService.getPromoByCode(code);
        return promo;
      }
      return rejectWithValue("Promo code is not valid");
    } catch (error: any) {
      return rejectWithValue(error.message || "Invalid promo code");
    }
  },
);

// Slice
const promoSlice = createSlice({
  name: "promos",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = null;
    },
    clearValidatedPromo: (state) => {
      state.validatedPromo = null;
    },
    clearCurrentPromo: (state) => {
      state.currentPromo = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch all promos
    builder
      .addCase(fetchPromos.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchPromos.fulfilled,
        (state, action: PayloadAction<PromoResponse[]>) => {
          state.loading = false;
          state.promos = Array.isArray(action.payload) ? action.payload : [];
          state.error = null;
        },
      )
      .addCase(fetchPromos.rejected, (state, action) => {
        state.loading = false;
        state.promos = [];
        state.error = action.payload as string;
      });

    // Fetch promo by code
    builder
      .addCase(fetchPromoByCode.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchPromoByCode.fulfilled,
        (state, action: PayloadAction<PromoResponse>) => {
          state.loading = false;
          state.currentPromo = action.payload;
          state.error = null;
        },
      )
      .addCase(fetchPromoByCode.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create promo
    builder
      .addCase(createPromo.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = null;
      })
      .addCase(
        createPromo.fulfilled,
        (state, action: PayloadAction<PromoResponse>) => {
          state.loading = false;
          state.currentPromo = action.payload;
          state.promos.unshift(action.payload);
          state.success = "Promo code created successfully";
          state.error = null;
        },
      )
      .addCase(createPromo.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.success = null;
      });

    // Validate promo
    builder
      .addCase(validatePromo.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        validatePromo.fulfilled,
        (state, action: PayloadAction<PromoResponse>) => {
          state.loading = false;
          state.validatedPromo = action.payload;
          state.error = null;
        },
      )
      .addCase(validatePromo.rejected, (state, action) => {
        state.loading = false;
        state.validatedPromo = null;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearError,
  clearSuccess,
  clearValidatedPromo,
  clearCurrentPromo,
} = promoSlice.actions;
export default promoSlice.reducer;
