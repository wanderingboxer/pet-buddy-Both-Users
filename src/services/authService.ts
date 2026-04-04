import { User, UserRole } from '../types';
import { api } from './api';

// Role-specific keys so vet and pet parent sessions never overwrite each other
const KEY_PARENT = 'pb_session_parent';
const KEY_VET = 'pb_session_vet';

const keyForRole = (role: UserRole): string =>
    role === 'pet_parent' || role === 'admin' ? KEY_PARENT : KEY_VET;

export const authService = {

    login: async (email: string, password: string): Promise<User> => {
        const user = await api.getUserByEmail(email);
        if (!user) throw new Error('User not found');
        if (user.password !== password) throw new Error('Invalid password');

        localStorage.setItem(keyForRole(user.role), JSON.stringify(user));
        return user;
    },

    signup: async (name: string, email: string, password: string, role: UserRole, city: string): Promise<User> => {
        const existing = await api.getUserByEmail(email);
        if (existing) throw new Error('Email already registered');

        const newUser = await api.createUser({
            name, email, password, role, city,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
        });

        localStorage.setItem(keyForRole(newUser.role), JSON.stringify(newUser));
        return newUser;
    },

    logout: (role?: UserRole) => {
        if (!role) {
            // Logout from whichever session exists (used by current user)
            localStorage.removeItem(KEY_PARENT);
            localStorage.removeItem(KEY_VET);
        } else {
            localStorage.removeItem(keyForRole(role));
        }
    },

    getCurrentUser: (): User | null => {
        // Return any active session (for checkSession on app load)
        const parent = localStorage.getItem(KEY_PARENT);
        const vet = localStorage.getItem(KEY_VET);
        // Prefer the most recently set one — use whichever exists (single tab scenario)
        return parent ? JSON.parse(parent) : vet ? JSON.parse(vet) : null;
    },

    getParentSession: (): User | null => {
        const stored = localStorage.getItem(KEY_PARENT);
        return stored ? JSON.parse(stored) : null;
    },

    getVetSession: (): User | null => {
        const stored = localStorage.getItem(KEY_VET);
        return stored ? JSON.parse(stored) : null;
    },

    updateCurrentUser: (user: User) => {
        localStorage.setItem(keyForRole(user.role), JSON.stringify(user));
    },
};
