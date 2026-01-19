import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authApi, type AuthResponse } from '@/lib/api/auth';
import { apiClient } from '@/lib/api/client';

interface AuthState {
  user: AuthResponse['user'] | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await authApi.login({ email, password });
          
          // Check if user is admin (backend returns 'admin' in lowercase)
          const isAdmin = response.user.roles?.some(
            (role: string) => role.toLowerCase() === 'admin'
          );
          if (!isAdmin) {
            throw new Error('Accès refusé. Seuls les administrateurs peuvent accéder à ce panel.');
          }

          // Store tokens (backend returns camelCase: accessToken, refreshToken)
          apiClient.setToken(response.accessToken, response.refreshToken);
          
          set({
            user: response.user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          apiClient.setToken('');
          set({
            user: null,
            isAuthenticated: false,
          });
        }
      },

      checkAuth: async () => {
        set({ isLoading: true });
        try {
          const user = await authApi.getMe();
          
          // Check if user is admin (backend returns 'admin' in lowercase)
          const isAdmin = user.roles?.some(
            (role: string) => role.toLowerCase() === 'admin'
          );
          if (!isAdmin) {
            throw new Error('Accès refusé');
          }

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
          throw error;
        }
      },
    }),
    {
      name: 'admin-auth-storage',
      storage: typeof window !== 'undefined' ? createJSONStorage(() => localStorage) : undefined,
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
