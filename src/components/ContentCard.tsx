import { useState } from 'react';
import type { FC } from 'react';
import {
  FaComment,
  FaHeart,
  FaPlay,
  FaRegHeart,
  FaShareAlt,
} from 'react-icons/fa';
import { api } from '../services/api';
import { CommentForm } from './CommentForm';

/** Contenido del feed tal como lo devuelve GET /content. */
export interface ContentItem {
  id: number;
  church_id?: number;
  church_name?: string;
  type?: string;
  title: string;
  description?: string;
  author_name?: string;
  author_story?: string;
  youtube_url?: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  likes: number;
  shares?: number;
  views?: number;
  created_at?: string;
}

export interface ContentCardProps {
  id: number;
  title: string;
  author_name: string;
  church_name: string;
  thumbnail_url: string;
  likes: number;
  duration_seconds: number;
  description?: string;
  youtube_url?: string;
  type?: string;
  shares?: number;
}

const TYPE_LABELS: Record<string, { label: string; className: string }> = {
  testimony: { label: 'Testimonio', className: 'bg-indigo-600' },
  sermon: { label: 'Prédica', className: 'bg-emerald-600' },
  prayer: { label: 'Oración', className: 'bg-amber-500' },
  song: { label: 'Canción', className: 'bg-rose-500' },
  baptism: { label: 'Bautismo', className: 'bg-sky-600' },
  event: { label: 'Evento', className: 'bg-violet-600' },
};

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Tarjeta de video del feed: thumbnail de YouTube con duración,
 * título, autor e iglesia, like (POST /like-content), comentarios
 * (POST /add-comment) y compartir por WhatsApp.
 */
export const ContentCard: FC<ContentCardProps> = ({
  id,
  title,
  author_name,
  church_name,
  thumbnail_url,
  likes: initialLikes,
  duration_seconds,
  description,
  youtube_url,
  type,
  shares,
}) => {
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [liking, setLiking] = useState(false);
  const [likeError, setLikeError] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const [showCommentForm, setShowCommentForm] = useState(false);

  const typeBadge = type ? TYPE_LABELS[type] : undefined;
  const shareText = youtube_url ? `${title} ${youtube_url}` : title;
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const handleLike = async () => {
    if (liking || liked) return;
    setLiking(true);
    setLikeError(false);
    try {
      const data = await api.likeContent(id);
      if (data?.success) {
        setLikes(data.data.likes);
        setLiked(true);
      } else {
        setLikeError(true);
      }
    } catch (error) {
      console.error('Error al dar like:', error);
      setLikeError(true);
    } finally {
      setLiking(false);
    }
  };

  const thumbnail = (
    <div className="relative aspect-video bg-indigo-100">
      {!thumbFailed && thumbnail_url ? (
        <img
          src={thumbnail_url}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setThumbFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-indigo-100 text-indigo-400">
          <FaPlay className="h-10 w-10" aria-hidden="true" />
        </div>
      )}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-indigo-600 shadow transition hover:bg-white">
          <FaPlay className="ml-1 h-5 w-5" aria-hidden="true" />
        </span>
      </span>
      {typeBadge && (
        <span
          className={`absolute left-2 top-2 rounded-full px-2 py-1 text-xs font-semibold text-white ${typeBadge.className}`}
        >
          {typeBadge.label}
        </span>
      )}
      <span className="absolute bottom-2 right-2 rounded bg-black/75 px-2 py-1 text-xs font-medium text-white">
        {formatDuration(duration_seconds)}
      </span>
    </div>
  );

  return (
    <article className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md">
      {youtube_url ? (
        <a
          href={youtube_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ver video: ${title}`}
          className="block"
        >
          {thumbnail}
        </a>
      ) : (
        thumbnail
      )}

      <div className="p-4">
        <h3 className="mb-2 line-clamp-2 text-lg font-bold text-gray-900">{title}</h3>
        {description && (
          <p className="mb-2 line-clamp-2 text-sm text-gray-600">{description}</p>
        )}
        <p className="text-sm font-medium text-gray-700">{author_name}</p>
        <p className="mb-4 text-xs text-gray-500">{church_name}</p>

        <div className="flex flex-wrap items-center gap-4 border-t border-gray-100 pt-3">
          <button
            type="button"
            onClick={handleLike}
            disabled={liking || liked}
            aria-label={liked ? 'Ya te gusta este contenido' : 'Me gusta'}
            className={`flex items-center gap-1.5 text-sm font-medium transition ${
              liked
                ? 'text-red-500'
                : 'text-gray-600 hover:text-red-500'
            } disabled:cursor-default disabled:opacity-70`}
          >
            {liked ? (
              <FaHeart className="h-4 w-4" aria-hidden="true" />
            ) : (
              <FaRegHeart className="h-4 w-4" aria-hidden="true" />
            )}
            {likes}
          </button>

          <button
            type="button"
            onClick={() => setShowCommentForm((open) => !open)}
            aria-expanded={showCommentForm}
            className="flex items-center gap-1.5 text-sm font-medium text-gray-600 transition hover:text-indigo-600"
          >
            <FaComment className="h-4 w-4" aria-hidden="true" />
            Comentar
          </button>

          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm font-medium text-gray-600 transition hover:text-emerald-600"
          >
            <FaShareAlt className="h-4 w-4" aria-hidden="true" />
            Compartir
            {typeof shares === 'number' && shares > 0 && (
              <span className="text-xs text-gray-400">({shares})</span>
            )}
          </a>
        </div>

        {likeError && (
          <p className="mt-3 text-sm text-red-600">
            No se pudo registrar tu like. Intenta de nuevo.
          </p>
        )}

        {showCommentForm && <CommentForm contentId={id} />}
      </div>
    </article>
  );
};

export default ContentCard;
