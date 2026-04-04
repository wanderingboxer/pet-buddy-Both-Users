import { create } from 'zustand';
import { User, UserRole } from '../types';
import { authService } from '../services/authService';

interface AuthState {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (name: string, email: string, password: string, role: UserRole, city: string) => Promise<void>;
    logout: () => void;
    checkSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isLoading: true,

    login: async (email, password) => {
        set({ isLoading: true });
        try {
            const user = await authService.login(email, password);
            set({ user, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    signup: async (name, email, password, role, city) => {
        set({ isLoading: true });
        try {
            const user = await authService.signup(name, email, password, role, city);
            set({ user, isLoading: false });
        } catch (error) {
            set({ isLoading: false });
            throw error;
        }
    },

    logout: () => {
        authService.logout();
        set({ user: null });
    },

    checkSession: () => {
        const user = authService.getCurrentUser();
        set({ user, isLoading: false });
    }
}));
