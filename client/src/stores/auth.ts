import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api, authApi, User } from '../api';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  clearError: () => void;
}

/**
 * 认证状态管理
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await authApi.login(email, password);
          api.setToken(data.token);
          set({ user: data.user, token: data.token, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
          throw error;
        }
      },

      register: async (email, username, password) => {
        set({ isLoading: true, error: null });
        try {
          const { data } = await authApi.register(email, username, password);
          api.setToken(data.token);
          set({ user: data.user, token: data.token, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
          throw error;
        }
      },

      logout: () => {
        api.setToken(null);
        set({ user: null, token: null });
      },

      fetchUser: async () => {
        const { token } = get();
        if (!token) return;

        api.setToken(token);
        set({ isLoading: true });
        try {
          const { data } = await authApi.me();
          set({ user: data, isLoading: false });
        } catch {
          set({ user: null, token: null, isLoading: false });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          api.setToken(state.token);
          state.fetchUser();
        }
      },
    }
  )
);
