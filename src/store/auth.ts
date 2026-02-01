import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
    id: number;
    nickname: string;
    role: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isHydrated: boolean;
    login: (user: User, token: string) => void;
    logout: () => void;
    setHydrated: (hydrated: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isHydrated: false,
            login: (user, token) => set({ user, token }),
            logout: () => set({ user: null, token: null }),
            setHydrated: (hydrated) => set({ isHydrated: hydrated }),
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({ user: state.user, token: state.token }),
            onRehydrateStorage: () => (state) => {
                state?.setHydrated(true);
            },
        }
    )
);
