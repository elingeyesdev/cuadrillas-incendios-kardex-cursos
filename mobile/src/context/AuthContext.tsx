import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import authService from '../services/authService';

interface User {
    id: string;
    nombre: string;
    apellido: string;
    ci: string;
    fecha_nacimiento: string;
    telefono: string;
    email: string;
    genero_id?: string | null;
    genero?: { id: string; codigo: string; descripcion: string; activo: boolean } | null;
    tipo_sangre_id?: string | null;
    tipos_sangre?: { id: string; codigo: string; descripcion: string; activo: boolean } | null;
    nivel_entrenamiento_id?: string | null;
    niveles_entrenamiento?: { id: string; nivel: string; descripcion: string; orden: number; activo: boolean } | null;
    rol_id: string | null;
    role?: { id: string; codigo: string; nombre: string; descripcion: string; activo: boolean } | null;
    estado_id: string | null;
    estados_sistema?: { id: string; codigo: string; nombre: string; descripcion: string; color: string; activo: boolean } | null;
    creado: string;
    actualizado: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (identifier: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Restore session on app launch
    useEffect(() => {
        restoreSession();
    }, []);

    const restoreSession = async () => {
        try {
            const storedToken = await authService.getToken();
            const storedUser = await authService.getUser();

            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(storedUser as User);
            }
        } catch (error) {
            console.error('Error restoring session:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (identifier: string, password: string) => {
        try {
            const response = await authService.login(identifier, password);
            setUser(response.user as User);
            setToken(response.token);
        } catch (error) {
            throw error;
        }
    };

    const logout = async () => {
        try {
            await authService.logout();
            setUser(null);
            setToken(null);
        } catch (error) {
            console.error('Logout error:', error);
            throw error;
        }
    };

    const value: AuthContextType = {
        user,
        token,
        isLoading,
        isAuthenticated: !!token,
        login,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
