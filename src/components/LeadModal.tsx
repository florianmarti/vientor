import { useEffect, useRef, useState } from 'react';
import type { FC, FormEvent } from 'react';
import { FiCheckCircle, FiSend, FiX } from 'react-icons/fi';
import { api } from '../services/api';

export interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Modal de captación de leads: formulario "Quiero conocer a Jesús".
 * Email requerido (con validación de formato); nombre, teléfono y
 * mensaje opcionales. Al enviar llama a POST /add-lead con
 * interest_type 'salvation'. Éxito y errores se muestran en línea,
 * sin alert(). Se cierra con la X, clic en el fondo o tecla Escape.
 */
export const LeadModal: FC<LeadModalProps> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  // Al abrir: formulario limpio y foco en el email.
  useEffect(() => {
    if (!isOpen) return;
    setEmail('');
    setFullName('');
    setPhone('');
    setMessage('');
    setError(null);
    setBusy(false);
    setSubmitted(false);
    emailRef.current?.focus();
  }, [isOpen]);

  // Cerrar con Escape y bloquear el scroll del fondo mientras está abierto.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Escribe un correo válido, por ejemplo tu@correo.com.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const data = await api.addLead({
        email: trimmedEmail,
        full_name: fullName.trim() || undefined,
        phone: phone.trim() || undefined,
        interest_type: 'salvation',
        message: message.trim() || undefined,
      });
      if (data?.success) {
        setSubmitted(true);
      } else {
        // La API devuelve "Este email ya está registrado" si se repite.
        setError(data?.error ?? 'No se pudo enviar. Intenta de nuevo.');
      }
    } catch (err) {
      console.error('Error al enviar el lead:', err);
      setError('No pudimos enviar tu mensaje. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-4 sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lead-modal-title"
        aria-describedby="lead-modal-description"
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="lead-modal-title" className="text-xl font-bold text-gray-900">
              Quiero conocer a Jesús
            </h2>
            <p id="lead-modal-description" className="mt-1 text-sm text-gray-600">
              Déjanos tus datos y una iglesia cercana te contactará para
              acompañarte en este paso de fe.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <FiX className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="py-4 text-center">
            <FiCheckCircle
              className="mx-auto mb-3 h-14 w-14 text-emerald-500"
              aria-hidden="true"
            />
            <p className="text-lg font-semibold text-gray-900">
              ¡Gracias por tu decisión!
            </p>
            <p className="mt-2 text-sm text-gray-600">
              Te contactaremos pronto. Mientras tanto, puedes explorar los
              testimonios del feed.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="lead-email"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Correo electrónico *
              </label>
              <input
                ref={emailRef}
                id="lead-email"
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
                htmlFor="lead-name"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Nombre
              </label>
              <input
                id="lead-name"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                placeholder="Tu nombre"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="lead-phone"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Teléfono
              </label>
              <input
                id="lead-phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                placeholder="55 1234 5678"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="lead-message"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Mensaje
              </label>
              <textarea
                id="lead-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={3}
                placeholder="Cuéntanos qué te mueve a dar este paso..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <FiSend className="h-4 w-4" aria-hidden="true" />
              {busy ? 'Enviando...' : 'Entrégale tu vida a Jesús'}
            </button>

            <p className="text-center text-xs text-gray-500">
              Tus datos solo se usan para contactarte. No se comparten con
              terceros.
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default LeadModal;
