import { useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import { FaFacebookF, FaWhatsapp } from 'react-icons/fa';
import { FiCopy } from 'react-icons/fi';

export interface ShareBarProps {
  title: string;
  contentUrl: string;
  shares?: number;
}

const whatsappMessage = (title: string, url: string) =>
  `Mira este testimonio: ${title}. 🕊️ Únete a la Red de Iglesias Cristianas ${url}`;

/**
 * Barra para compartir un testimonio: WhatsApp, Facebook y copiar enlace.
 * La paloma 🕊️ va solo en el texto del mensaje, nunca en la UI.
 */
export const ShareBar: FC<ShareBarProps> = ({ title, contentUrl, shares }) => {
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2000);
  };

  const copyFallback = (text: string): boolean => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(contentUrl);
        showToast('¡Copiado!');
        return;
      }
    } catch {
      // Si la API del portapapeles falla, se intenta el fallback.
    }
    if (copyFallback(contentUrl)) {
      showToast('¡Copiado!');
    } else {
      showToast('No se pudo copiar el enlace.');
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    whatsappMessage(title, contentUrl),
  )}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    contentUrl,
  )}`;

  return (
    <div className="mb-4">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
        Compartir
        {typeof shares === 'number' && shares > 0 && (
          <span className="text-gray-400">({shares})</span>
        )}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Compartir en WhatsApp"
          aria-label="Compartir en WhatsApp"
          className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white transition hover:opacity-90"
          style={{ backgroundColor: '#25D366' }}
        >
          <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Compartir en Facebook"
          aria-label="Compartir en Facebook"
          className="flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white transition hover:opacity-90"
          style={{ backgroundColor: '#1877F2' }}
        >
          <FaFacebookF className="h-4 w-4" aria-hidden="true" />
          Facebook
        </a>
        <button
          type="button"
          onClick={handleCopy}
          title="Copiar enlace"
          aria-label="Copiar enlace"
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <FiCopy className="h-4 w-4" aria-hidden="true" />
          Copiar link
        </button>
      </div>
      {toast && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2 text-center text-sm font-medium text-emerald-600"
        >
          {toast}
        </p>
      )}
    </div>
  );
};

export default ShareBar;
