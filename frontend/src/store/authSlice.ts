import { createSlice } from "@reduxjs/toolkit";




export interface AuthUser {
  id: number;
  username?: string;
  displayName?: string;
}

const initialState: { user: AuthUser | null } = {
  // token: initialToken,
  user: null,
  // isAuthenticated: !!initialToken,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { user } = action.payload ?? {};

      // state.token = accessToken;
      state.user = user;
      // state.isAuthenticated = !!accessToken;
      // localStorage.setItem(TOKEN_KEY, accessToken);
      // localStorage.setItem(USER_KEY, btoa(JSON.stringify(user)));
    },
    logout(state) {
      // localStorage.removeItem(TOKEN_KEY);
      // localStorage.removeItem(USER_KEY);
      state = { user: null };
      return state;
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
