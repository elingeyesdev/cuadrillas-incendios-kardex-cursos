import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 🌐 API Configuration
// Automatically switches between development and production environments
// - Development (__DEV__ = true): Uses local network IP for testing
// - Production (__DEV__ = false): Uses deployed backend at brigadas.dasalas.shop
//
// 📱 Development Notes:
// - Android emulator: use 10.0.2.2 instead of 127.0.0.1
// - iOS simulator: use 127.0.0.1
// - Physical device: use your computer's network IP (e.g., 192.168.1.19 or 10.26.13.223)

// Using production server for both dev and prod since local server is not running
const PRODUCTION_URL = 'http://brigadas.dasalas.shop/api'; // Production API

const BASE_URL = PRODUCTION_URL;

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Request interceptor - Attach Bearer token to every request
api.interceptors.request.use(
    async (config) => {
        try {
            const token = await AsyncStorage.getItem('auth_token');
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        } catch (error) {
            console.error('Error reading token from storage:', error);
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        if (error.response) {
            // Server responded with error status
            const { status, data } = error.response;

            if (status === 401) {
                // Unauthorized - clear token and redirect to login
                await AsyncStorage.multiRemove(['auth_token', 'user_data']);
                // You can emit an event here to redirect to login
                console.log('Unauthorized - Token expired or invalid');
            } else if (status === 422) {
                // Validation error
                console.log('Validation error:', data.errors);
            } else if (status === 500) {
                console.error('Server error:', data.message);
            }
        } else if (error.request) {
            // Request made but no response received
            console.error('Network error - No response from server');
        } else {
            // Something else happened
            console.error('Request error:', error.message);
        }

        return Promise.reject(error);
    }
);

export default api;
