
import { createSlice } from "@reduxjs/toolkit";

const pharmacySlice = createSlice({
  name: "pharmacy",

  initialState: {
    pharmacies: [],
    pharmaciesStats: {
      totalPharmacies: 0,
      pendingPharmacies: 0,
      approvedPharmacies: 0,
      rejectedPharmacies: 0,
    },
    loading: false,
    error: null,
  },

  reducers: {
    getAllPharmacies: (state, action) => {
      state.pharmacies = action.payload;
    },

    getPharmacyStats: (state, action) => {
      state.pharmaciesStats = action.payload;
    },

    setPharmacyLoading: (state, action) => {
      state.loading = action.payload;
    },

    setPharmacyError: (state, action) => {
      state.error = action.payload;
    },

    updatePharmacy: (state, action) => {
      const index = state.pharmacies.findIndex(
        (pharmacy) => pharmacy._id === action.payload._id
      );

      if (index !== -1) {
        state.pharmacies[index] = action.payload;
      }
    },
  },
});

export const {
  getAllPharmacies,
  getPharmacyStats,
  setPharmacyLoading,
  setPharmacyError,
  updatePharmacy,
} = pharmacySlice.actions;

export default pharmacySlice.reducer;
