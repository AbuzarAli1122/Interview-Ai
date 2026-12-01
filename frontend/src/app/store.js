
import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/services/authSlice.js";
import aiReducer from "../features/interview/services/aiSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    interview: aiReducer
  },
});
