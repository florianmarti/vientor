import { useState } from 'react';
import type { FC, FormEvent } from 'react';
import { api } from '../services/api';

export interface CommentFormProps {
  contentId: number;
}

/**
 * Formulario compacto para comentar un contenido (POST /add-comment).
 * Nombre y comentario son obligatorios; el correo es opcional.
 */
export const CommentForm: FC<CommentFormProps> = ({ contentId }) => {
  const [author, setAuthor] = useState('');
  const [email, setEmail] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (text.trim().length < 2 || author.trim().length === 0) {
      setMessage({
        kind: 'error',
        text: 'Escribe tu nombre y un comentario de al menos 2 caracteres.',
      });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const data = await api.addComment({
        content_id: contentId,
        author_name: author.trim(),
        author_email: email.trim() || undefined,
        text: text.trim(),
      });
      if (data?.success) {
        setText('');
        setMessage({
          kind: 'success',
          text: 'Comentario guardado. Será revisado antes de publicar.',
        });
      } else {
        setMessage({
          kind: 'error',
          text: data?.error ?? 'No se pudo guardar el comentario. Intenta de nuevo.',
        });
      }
    } catch (error) {
      console.error('Error al comentar:', error);
      setMessage({
        kind: 'error',
        text: 'No se pudo guardar el comentario. Intenta de nuevo.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3 border-t border-gray-100 pt-4">
      <div>
        <label htmlFor={`comment-author-${contentId}`} className="mb-1 block text-sm font-medium text-gray-700">
          Nombre
        </label>
        <input
          id={`comment-author-${contentId}`}
          type="text"
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
          placeholder="Tu nombre"
        />
      </div>
      <div>
        <label htmlFor={`comment-email-${contentId}`} className="mb-1 block text-sm font-medium text-gray-700">
          Correo (opcional)
        </label>
        <input
          id={`comment-email-${contentId}`}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
          placeholder="tu@correo.com"
        />
      </div>
      <div>
        <label htmlFor={`comment-text-${contentId}`} className="mb-1 block text-sm font-medium text-gray-700">
          Comentario
        </label>
        <textarea
          id={`comment-text-${contentId}`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
          placeholder="Esta historia me inspiró..."
        />
      </div>
      {message && (
        <p
          className={`text-sm ${
            message.kind === 'success' ? 'text-emerald-600' : 'text-red-600'
          }`}
        >
          {message.text}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
      >
        {busy ? 'Enviando...' : 'Enviar comentario'}
      </button>
    </form>
  );
};

export default CommentForm;
