import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './Api';

const AUTH_TOKEN_KEY = 'auth_token';
const USER_DATA_KEY = 'user_data';

const authService = {
    /**
     * Login user with email/CI and password
     * @param {string} identifier - Email or CI
     * @param {string} password - User password
     * @returns {Promise<{user: object, token: string}>}
     */
    async login(identifier, password) {
        try {
            // Determine if identifier is email or CI
            const isEmail = identifier.includes('@');
            const payload = {
                password,
                ...(isEmail ? { email: identifier } : { ci: identifier }),
            };

            const response = await api.post('/login', payload);

            // Validate response structure
            if (!response.data || !response.data.user || !response.data.token) {
                throw new Error('Invalid response format from server');
            }

            const { user, token } = response.data;

            // Validate user ID is UUID
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
            if (!uuidRegex.test(user.id)) {
                console.warn('Warning: User ID is not a valid UUID');
            }

            // Store token and user data
            await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
            await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));

            return { user, token };
        } catch (error) {
            if (error.response) {
                // Server responded with error
                const { status, data } = error.response;

                if (status === 401) {
                    throw new Error('Credenciales incorrectas');
                } else if (status === 422) {
                    throw new Error(data.message || 'Datos inválidos');
                } else {
                    throw new Error('Error del servidor. Intenta nuevamente.');
                }
            } else if (error.request) {
                throw new Error('No se pudo conectar al servidor. Verifica tu conexión.');
            } else {
                throw new Error(error.message || 'Error desconocido');
            }
        }
    },

    /**
     * Logout user - clear stored data
     */
    async logout() {
        try {
            // Solo borra datos locales, ignora backend logout
            await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, USER_DATA_KEY]);
        } catch (error) {
            console.error('Logout error:', error);
            throw error;
        }
    },

    /**
     * Get stored authentication token
     * @returns {Promise<string|null>}
     */
    async getToken() {
        try {
            return await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        } catch (error) {
            console.error('Error getting token:', error);
            return null;
        }
    },

    /**
     * Get stored user data
     * @returns {Promise<object|null>}
     */
    async getUser() {
        try {
            const userData = await AsyncStorage.getItem(USER_DATA_KEY);
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error('Error getting user data:', error);
            return null;
        }
    },

    /**
     * Check if user is authenticated
     * @returns {Promise<boolean>}
     */
    async isAuthenticated() {
        const token = await this.getToken();
        return !!token;
    },

    /**
     * Store token
     * @param {string} token
     */
    async setToken(token) {
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
    },

    /**
     * Store user data
     * @param {object} user
     */
    async setUser(user) {
        await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
    },
};

export default authService;
