import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'USER' | 'ADMIN';
  isEmailVerified: boolean;
}

interface Wallet {
  address: string;
  balance: number;
  usdtBalance: number;
  network: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  wallet: Wallet | null;
  setAuth: (token: string, user: User, wallet?: Wallet | null) => void;
  setWallet: (wallet: Wallet) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      wallet: null,
      setAuth: (token, user, wallet = null) => set({ token, user, wallet }),
      setWallet: (wallet) => set({ wallet }),
      logout: () => set({ token: null, user: null, wallet: null }),
      isAuthenticated: () => !!get().token,
      isAdmin: () => get().user?.role === 'ADMIN',
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        wallet: state.wallet,
      }),
    }
  )
);
