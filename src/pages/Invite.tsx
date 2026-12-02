import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { RegisterForm } from '../components/RegisterForm';

type ValidateState =
  | { status: 'checking' }
  | { status: 'invalid'; reason: string }
  | {
      status: 'valid';
      role?: string;
      emailInvited?: string;
    };

/**
 * Página de invitación `/invitar/:code`.
 * Primero valida el código con GET /invitations-validate?code=:
 * - Válida → formulario de registro con el email pre-llenado y el
 *   código de la URL.
 * - Inválida → muestra el motivo de la API + enlace a /login.
 */
export const Invite: FC = () => {
  const { code } = useParams<{ code: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState<ValidateState>({ status: 'checking' });

  useEffect(() => {
    if (!code) {
      setState({
        status: 'invalid',
        reason: 'Falta el código de invitación en el enlace.',
      });
      return;
    }
    let cancelled = false;
    api
      .validateInvitation(code)
      .then((data) => {
        if (cancelled) return;
        if (data?.success && data.valid) {
          setState({
            status: 'valid',
            role: data.invitation?.role,
            emailInvited: data.invitation?.email_invited,
          });
        } else {
          setState({
            status: 'invalid',
            reason:
              data?.reason ??
              data?.error ??
              'Esta invitación no es válida.',
          });
        }
      })
      .catch(() => {
        if (cancelled) return;
        setState({
          status: 'invalid',
          reason: 'No pudimos validar la invitación. Revisa tu conexión e inténtalo de nuevo.',
        });
      });
    return () => {
      cancelled = true;
    };
  }, [code]);

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-sm sm:p-8">
        {state.status === 'checking' && (
          <p className="text-center text-sm font-medium text-gray-500" aria-live="polite">
            Validando tu invitación…
          </p>
        )}

        {state.status === 'invalid' && (
          <>
            <h1 className="text-2xl font-bold text-gray-900">
              Esta invitación no es válida
            </h1>
            <p role="alert" className="mt-3 text-sm text-red-600">
              {state.reason}
            </p>
            <p className="mt-4 text-sm text-gray-600">
              Pide un nuevo enlace de invitación a tu iglesia, o inicia sesión
              si ya tienes cuenta.
            </p>
            <Link
              to="/login"
              className="mt-6 block rounded-lg bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Ir a iniciar sesión
            </Link>
          </>
        )}

        {state.status === 'valid' && code && (
          <>
            <h1 className="text-2xl font-bold text-gray-900">
              ¡Fuiste invitado a la red!
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              {state.emailInvited
                ? `Tu invitación es para ${state.emailInvited}. `
                : ''}
              Completa tu registro para unirte
              {state.role ? ` como ${state.role}` : ''}.
            </p>
            <div className="mt-6">
              <RegisterForm
                initialEmail={state.emailInvited ?? ''}
                invitationCode={code}
                lockCode
                onSuccess={() => navigate('/', { replace: true })}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Invite;
