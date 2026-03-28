import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "booking_auth_token";

function loadToken() {
  try {
    return localStorage.getItem(STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

const initialState = {
  token: loadToken(),
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setToken(state, action) {
      state.token = action.payload;
      try {
        if (action.payload) {
          localStorage.setItem(STORAGE_KEY, action.payload);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      } catch {
        /* ignore */
      }
    },
    logout(state) {
      state.token = null;
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
    },
  },
});

export const { setToken, logout } = authSlice.actions;
export default authSlice.reducer;
