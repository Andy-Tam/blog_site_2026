import { createSlice } from "@reduxjs/toolkit";

const TOKEN_KEY = "access_token";
const USER_KEY = "auth_user";

const loadToken = () => localStorage.getItem(TOKEN_KEY) ?? null;
const loadUser = () => {
  try {
    const user = localStorage.getItem(USER_KEY);
    if (!user) return null;
    return JSON.parse(atob(user));
  } catch (error) {
    return null;
  }
};

const initialToken = loadToken();
const initialUser = loadUser();

const initialState = {
  token: initialToken,
  user: initialUser,
  isAuthenticated: !!initialToken,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { accessToken, user } = action.payload;

      state.token = accessToken;
      state.user = user;
      state.isAuthenticated = !!accessToken;
      localStorage.setItem(TOKEN_KEY, accessToken);
      localStorage.setItem(USER_KEY, btoa(JSON.stringify(user)));
    },
    logout(state) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        state = { token: null, user: null, isAuthenticated: false };
        return state
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
