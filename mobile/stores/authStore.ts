import { create } from "zustand";
import * as SecureStore from "expo-secure-store";

interface AuthState {
  token: string | null;
  userId: string | null;
  isLoading: boolean;
  setAuth: (token: string, userId: string) => Promise<void>;
  loadAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  userId: null,
  isLoading: true,

  setAuth: async (token, userId) => {
    await SecureStore.setItemAsync("auth_token", token);
    await SecureStore.setItemAsync("user_id", userId);
    set({ token, userId });
  },

  loadAuth: async () => {
    try {
      const token = await SecureStore.getItemAsync("auth_token");
      const userId = await SecureStore.getItemAsync("user_id");
      set({ token, userId, isLoading: false });
    } catch {
      set({ token: null, userId: null, isLoading: false });
    }
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("auth_token");
    await SecureStore.deleteItemAsync("user_id");
    set({ token: null, userId: null });
  },
}));
