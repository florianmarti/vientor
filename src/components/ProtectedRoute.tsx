import type { FC, ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../context/AuthContext';

export interface ProtectedRouteProps {
  children: ReactNode;
  /** Roles permitidos; vacío = cualquier usuario autenticado */
  requiredRoles?: Role[];
}

/**
 * Guarda de rutas autenticadas.
 * - Mientras valida el token guardado, muestra carga.
 * - Sin usuario → /login.
 * - Con usuario pero sin el rol requerido → /.
 */
export const ProtectedRoute: FC<ProtectedRouteProps> = ({
  children,
  requiredRoles = [],
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm font-medium text-gray-500" aria-live="polite">
          Cargando…
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
