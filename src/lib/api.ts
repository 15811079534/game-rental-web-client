import axios from 'axios';
import { useAuthStore } from '../store/auth';

const api = axios.create({
    baseURL: 'http://localhost:8080/api', // Should be env variable but hardcoded for proto
    timeout: 10000,
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        // We need to access store outside of component, usage might vary.
        // We need to access store outside of component
        let token = useAuthStore.getState().token;

        // Fallback: try reading from localStorage directly if store is not yet hydrated
        if (!token && typeof window !== 'undefined') {
            try {
                const storage = localStorage.getItem('auth-storage');
                if (storage) {
                    const parsed = JSON.parse(storage);
                    token = parsed.state?.token;
                }
            } catch {
                // Ignore parse error
            }
        }

        console.log(`[API] Request to ${config.url} | Token: ${token ? token.substring(0, 10) + '...' : 'NULL'}`);

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
    (response) => response.data, // Unwrap data
    (error) => {
        if (error.response?.status === 401) {
            useAuthStore.getState().logout();
        }
        return Promise.reject(error);
    }
);

export default api;
