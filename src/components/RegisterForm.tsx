import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface RegisterFormProps {
  /** Email inicial (p. ej. el de la invitación) */
  initialEmail?: string;
  /** Código de invitación inicial (p. ej. desde la URL /invitar/:code) */
  invitationCode?: string;
  /** Si es true, el código no se puede editar (viene de la URL) */
  lockCode?: boolean;
  /** Se llama con el usuario ya autenticado tras un registro exitoso */
  onSuccess: () => void;
}

/**
 * Formulario de registro con invitación (POST /auth-register).
 * Email, contraseña (mínimo 8 caracteres), nombre completo y código
 * de invitación. Errores en línea en español, sin alert().
 */
export const RegisterForm: FC<RegisterFormProps> = ({
  initialEmail = '',
  invitationCode = '',
  lockCode = false,
  onSuccess,
}) => {
  const { register } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [code, setCode] = useState(invitationCode);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Escribe un correo válido, por ejemplo tu@correo.com.');
      return;
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (!fullName.trim()) {
      setError('Escribe tu nombre completo.');
      return;
    }
    if (!code.trim()) {
      setError('Escribe el código de invitación.');
      return;
    }
    setBusy(true);
    setError(null);
    const data = await register({
      email: trimmedEmail,
      password,
      full_name: fullName.trim(),
      invitation_code: code.trim(),
    });
    setBusy(false);
    if (data?.success) {
      onSuccess();
    } else {
      setError(data?.error ?? 'No se pudo completar el registro. Intenta de nuevo.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="register-email" className="mb-1 block text-sm font-medium text-gray-700">
          Correo electrónico *
        </label>
        <input
          id="register-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoComplete="email"
          placeholder="tu@correo.com"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="register-password"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Contraseña *
        </label>
        <input
          id="register-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="register-name" className="mb-1 block text-sm font-medium text-gray-700">
          Nombre completo *
        </label>
        <input
          id="register-name"
          type="text"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          required
          autoComplete="name"
          placeholder="Tu nombre y apellido"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="register-code" className="mb-1 block text-sm font-medium text-gray-700">
          Código de invitación *
        </label>
        <input
          id="register-code"
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          required
          disabled={lockCode}
          placeholder="vr_…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none disabled:bg-gray-100 disabled:text-gray-500"
        />
        {lockCode && (
          <p className="mt-1 text-xs text-gray-500">
            Código de tu invitación, ya incluido.
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {busy ? 'Creando tu cuenta…' : 'Crear mi cuenta'}
      </button>

      <p className="text-center text-sm text-gray-600">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-700">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
};

export default RegisterForm;
