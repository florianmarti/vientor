import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { api } from '../services/api';

export type Role = 'admin' | 'pastor' | 'congregante';

export interface User {
  id: number;
  email: string;
  full_name: string;
  church_id?: number | null;
  role: Role;
  status?: string;
  church?: {
    id: number;
    name: string;
    city: string;
    description?: string;
  };
}

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  message?: string;
  error?: string;
}

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'user';

interface AuthContextValue {
  user: User | null;
  /** true mientras se valida un token guardado al iniciar */
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResponse>;
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    invitation_code: string;
  }) => Promise<AuthResponse>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function storeSession(token: string, user: User) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

/**
 * Proveedor de autenticación.
 * - Al iniciar, si hay un token guardado, lo valida con GET /auth-me
 *   y restaura el usuario; si el token expiró o es inválido, limpia
 *   la sesión y queda sin usuario. El token dura 24 h según los docs.
 * - login/register guardan `auth_token` y `user` en localStorage.
 * - logout intenta POST /auth-logout, pero limpia local aunque falle.
 */
export const AuthProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const validatedRef = useRef(false);

  useEffect(() => {
    if (validatedRef.current) return;
    validatedRef.current = true;
    const token = readStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .getMe(token)
      .then((data) => {
        if (data?.success && data.user) {
          setUser(data.user as User);
        } else {
          clearSession();
        }
      })
      .catch(() => {
        clearSession();
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const saveAuth = useCallback((data: AuthResponse): AuthResponse => {
    if (data?.success && data.token && data.user) {
      storeSession(data.token, data.user);
      setUser(data.user);
    }
    return data;
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const data = (await api.login({ email, password })) as AuthResponse;
        return saveAuth(data);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.error('Error al iniciar sesión:', errorMsg);
        return {
          success: false,
          error: errorMsg || 'No pudimos iniciar sesión. Revisa tu conexión e inténtalo de nuevo.',
        } as AuthResponse;
      }
    },
    [saveAuth],
  );

  const register = useCallback(
    async (data: {
      email: string;
      password: string;
      full_name: string;
      invitation_code: string;
    }) => {
      try {
        const response = (await api.register(data)) as AuthResponse;
        return saveAuth(response);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.error('Error al registrarse:', errorMsg);
        return {
          success: false,
          error: errorMsg || 'No pudimos completar el registro. Revisa tu conexión e inténtalo de nuevo.',
        } as AuthResponse;
      }
    },
    [saveAuth],
  );

  const logout = useCallback(async () => {
    const token = readStoredToken();
    if (token) {
      try {
        await api.logout(token);
      } catch (err) {
        // Aunque falle el POST, la sesión local se limpia igual.
        console.error('Error al cerrar sesión en el servidor:', err);
      }
    }
    clearSession();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return context;
}
