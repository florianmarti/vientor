import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { api } from '../services/api';
import Swal from 'sweetalert2';
import './Dashboard.css';

interface InvitationInfo {
  churchName?: string;
  roleName?: string;
  email?: string;
}

/**
 * Página pública para aceptar una invitación por email (Phase 6D).
 * Link: /accept-invite?token=abc123
 * Verifica el token con GET /invitations/:token, muestra a qué iglesia
 * y con qué rol fue invitado, y crea la cuenta con POST /invitations/:token/accept.
 */
export default function AcceptInvite() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [invitation, setInvitation] = useState<InvitationInfo>({});
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage(
        'Este enlace no trae un token de invitación. Pide al pastor que te reenvíe la invitación.',
      );
      return;
    }
    verifyToken();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function verifyToken() {
    try {
      const res = await api.verifyInvitation(token);
      if (!res || res.success === false) {
        setStatus('error');
        setErrorMessage(
          res?.error === 'expired' || res?.status === 'expired'
            ? 'Esta invitación expiró (válida por 7 días). Pide al pastor que te envíe una nueva.'
            : 'Esta invitación no es válida o ya fue usada. Pide al pastor que te envíe una nueva.',
        );
        return;
      }
      // La forma de la respuesta depende del backend; se leen varias variantes.
      const inv = res.invitation || res;
      setInvitation({
        churchName:
          inv.church_name || inv.church?.name || inv.iglesia || undefined,
        roleName: inv.role_name || inv.role?.name || inv.rol || undefined,
        email: inv.email || undefined,
      });
      setStatus('ready');
    } catch (err) {
      console.error('Error verificando invitación:', err);
      setStatus('error');
      setErrorMessage(
        'No se pudo verificar la invitación. Puede que el backend todavía esté desplegando los endpoints; inténtalo de nuevo en unos minutos.',
      );
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      Swal.fire('Error', 'Escribe tu nombre', 'error');
      return;
    }
    if (password.length < 8) {
      Swal.fire('Error', 'La contraseña debe tener al menos 8 caracteres', 'error');
      return;
    }
    if (password !== confirmPassword) {
      Swal.fire('Error', 'Las contraseñas no coinciden', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.acceptInvitation(token, {
        full_name: fullName.trim(),
        password,
      });
      await Swal.fire(
        '¡Cuenta creada!',
        'Ya puedes iniciar sesión con tus credenciales.',
        'success',
      );
      navigate('/login', { replace: true });
    } catch (err) {
      Swal.fire(
        'Error',
        'No se pudo crear la cuenta. La invitación pudo haber expirado.',
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="dashboard-container">
      <Header />
      <main className="dashboard-main">
        {status === 'loading' && (
          <div className="loading">Verificando invitación…</div>
        )}

        {status === 'error' && (
          <div className="form-card" style={{ textAlign: 'center' }}>
            <h1>Invitación no válida</h1>
            <p>{errorMessage}</p>
            <Link to="/" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
              Volver al inicio
            </Link>
          </div>
        )}

        {status === 'ready' && (
          <form onSubmit={handleSubmit} className="form-card">
            <h1>Crear cuenta</h1>
            <p>
              {invitation.churchName && invitation.roleName
                ? `Invitado a unirse a ${invitation.churchName} como ${invitation.roleName}.`
                : invitation.roleName
                  ? `Invitado a unirse como ${invitation.roleName}.`
                  : 'Fuiste invitado a unirte a Viento Recio.'}
            </p>
            {invitation.email && (
              <p>
                Invitación para: <strong>{invitation.email}</strong>
              </p>
            )}

            <label htmlFor="invite-fullname">Nombre</label>
            <input
              id="invite-fullname"
              type="text"
              placeholder="Tu nombre completo"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <label htmlFor="invite-password">Contraseña</label>
            <input
              id="invite-password"
              type="password"
              placeholder="Mínimo 8 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <label htmlFor="invite-confirm">Confirmar contraseña</label>
            <input
              id="invite-confirm"
              type="password"
              placeholder="Repite la contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <div className="form-actions">
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Creando cuenta…' : 'Crear Cuenta'}
              </button>
            </div>
          </form>
        )}
      </main>
      <Footer />
    </div>
  );
}
