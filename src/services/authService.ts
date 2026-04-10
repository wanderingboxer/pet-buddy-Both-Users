import axios from 'axios';
import { User, UserRole } from '../types';
import { setAccessToken, getAccessToken } from './apiClient';

export const authService = {

    login: async (email: string, password: string): Promise<User> => {
        const { data } = await axios.post('/api/auth/login', { email, password }, { withCredentials: true });
        setAccessToken(data.accessToken);
        return data.user;
    },

    signup: async (name: string, email: string, password: string, role: UserRole, city: string): Promise<User> => {
        // Map frontend roles to backend enum values
        const backendRole = role === 'pet_parent' ? 'PET_PARENT' : 'VET_ADMIN';
        const { data } = await axios.post('/api/auth/register', { name, email, password, role: backendRole, city }, { withCredentials: true });
        setAccessToken(data.accessToken);
        return normalizeUser(data.user);
    },

    logout: async () => {
        try {
            await axios.post('/api/auth/logout', {}, { withCredentials: true });
        } catch { /* ignore */ }
        setAccessToken(null);
    },

    // Called on app load to restore session from the httpOnly refresh cookie
    checkSession: async (): Promise<User | null> => {
        try {
            const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true });
            setAccessToken(data.accessToken);

            // Fetch current user profile
            const { data: userData } = await axios.get('/api/auth/me', {
                headers: { Authorization: `Bearer ${data.accessToken}` },
                withCredentials: true,
            });
            return normalizeUser(userData.user);
        } catch {
            setAccessToken(null);
            return null;
        }
    },

    getCurrentUser: (): User | null => {
        // No longer used for session - use checkSession instead
        return null;
    },

    updateCurrentUser: async (updates: Partial<User>): Promise<User> => {
        const token = getAccessToken();
        const { data } = await axios.patch('/api/users/me', updates, {
            headers: { Authorization: `Bearer ${token}` },
            withCredentials: true,
        });
        return normalizeUser(data.user);
    },
};

// Map backend role enum to frontend role strings
function normalizeUser(user: any): User {
    const roleMap: Record<string, UserRole> = {
        PET_PARENT: 'pet_parent',
        VET_ADMIN: 'vet_admin',
        CLINIC_STAFF: 'clinic_staff',
        ADMIN: 'admin',
    };
    return {
        ...user,
        role: roleMap[user.role] || user.role,
        avatar: user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`,
        city: user.city || '',
        createdAt: user.createdAt || new Date().toISOString(),
    };
}
