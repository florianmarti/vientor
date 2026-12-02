import type { FC } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RegisterForm } from '../components/RegisterForm';

/**
 * Página de registro (POST /auth-register).
 * Requiere código de invitación (lo pide el backend).
 * Tras un registro exitoso redirige a `/` (home).
 */
export const Register: FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-gray-900">Crear tu cuenta</h1>
        <p className="mt-2 text-sm text-gray-600">
          Para unirte a la red necesitas un código de invitación de tu
          iglesia. La contraseña debe tener al menos 8 caracteres.
        </p>

        <div className="mt-6">
          <RegisterForm onSuccess={() => navigate('/', { replace: true })} />
        </div>
      </div>
    </div>
  );
};

export default Register;
