import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ContentCard } from '../components/ContentCard';
import type { ContentItem } from '../components/ContentCard';
import { api } from '../services/api';

type ContentType =
  | 'testimony'
  | 'sermon'
  | 'prayer'
  | 'song'
  | 'baptism'
  | 'event';

type Filter = 'all' | ContentType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'testimony', label: 'Testimonios' },
  { value: 'sermon', label: 'Prédicas' },
  { value: 'prayer', label: 'Oraciones' },
  { value: 'song', label: 'Canciones' },
  { value: 'baptism', label: 'Bautismos' },
  { value: 'event', label: 'Eventos' },
];

const PAGE_SIZE = 12;

interface ContentListResponse {
  success: boolean;
  data?: ContentItem[];
  total?: number;
  error?: string;
}

/**
 * Página principal del MVP: hero, filtro por tipo y feed de contenido
 * (GET /content) con paginación por botón "Cargar más".
 * Estados: carga inicial (skeletons), cargando más, error y vacío.
 */
export const Feed: FC = () => {
  const [filter, setFilter] = useState<Filter>('all');
  const [items, setItems] = useState<ContentItem[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const requestIdRef = useRef(0);

  // Filtro por iglesia desde la URL: /?church=<id>&churchName=<nombre>
  // (lo pone el enlace "Ver testimonios" de cada tarjeta en /iglesias).
  const [searchParams, setSearchParams] = useSearchParams();
  const churchIdRaw = searchParams.get('church');
  const churchId =
    churchIdRaw && /^\d+$/.test(churchIdRaw) ? Number(churchIdRaw) : undefined;
  const churchName = searchParams.get('churchName') ?? 'Iglesia';

  const loadPage = useCallback(
    async (
      selectedFilter: Filter,
      offset: number,
      append: boolean,
      selectedChurchId?: number,
    ) => {
      const requestId = ++requestIdRef.current;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }
      try {
        const response = (await api.getContent({
          type: selectedFilter === 'all' ? undefined : selectedFilter,
          church_id: selectedChurchId,
          limit: PAGE_SIZE,
          offset,
        })) as ContentListResponse;

        // Ignorar respuestas de peticiones ya superadas (cambio de filtro).
        if (requestId !== requestIdRef.current) return;

        if (!response?.success) {
          throw new Error(response?.error ?? 'La API no devolvió datos.');
        }
        const page = response.data ?? [];
        setItems((current) => (append ? [...current, ...page] : page));
        if (typeof response.total === 'number') {
          setTotal(response.total);
          setHasMore(offset + page.length < response.total);
        } else {
          setHasMore(page.length === PAGE_SIZE);
        }
        setError(null);
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        console.error('Error al cargar el feed:', err);
        setError(
          'No pudimos cargar los testimonios. Revisa tu conexión e inténtalo de nuevo.',
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    setItems([]);
    setTotal(null);
    setHasMore(false);
    void loadPage(filter, 0, false, churchId);
  }, [filter, churchId, loadPage]);

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    void loadPage(filter, items.length, true, churchId);
  };

  const clearChurchFilter = () => {
    setSearchParams({});
  };

  return (
    <section id="feed" className="bg-gray-50">
      {/* Hero del feed */}
      <div className="bg-indigo-600 px-4 py-12 text-center sm:py-16">
        <h1 className="mx-auto max-w-3xl text-3xl font-bold text-white sm:text-4xl">
          Testimonio de fe que cambia vidas
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-indigo-100 sm:text-lg">
          Testimonios, prédicas, oraciones, canciones y bautismos compartidos
          por iglesias, para que la fe se multiplique.
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Filtros por tipo */}
        <div
          className="mb-8 flex flex-wrap justify-center gap-2"
          role="group"
          aria-label="Filtrar contenido por tipo"
        >
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value)}
              aria-pressed={filter === option.value}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                filter === option.value
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:text-indigo-600'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* Filtro por iglesia activo */}
        {churchId !== undefined && (
          <div className="mb-6 flex flex-wrap items-center justify-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
            <p className="text-sm font-medium text-indigo-900">
              Contenido de {churchName}
            </p>
            <button
              type="button"
              onClick={clearChurchFilter}
              className="rounded-full border border-indigo-600 bg-white px-3 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
            >
              Ver todo el contenido
            </button>
          </div>
        )}

        {total !== null && !loading && !error && items.length > 0 && (
          <p className="mb-4 text-center text-sm text-gray-500">
            {total} {total === 1 ? 'testimonio' : 'testimonios'} en total
          </p>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="mb-4 font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => void loadPage(filter, 0, false, churchId)}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Intentar de nuevo
            </button>
          </div>
        )}

        {/* Carga inicial: skeletons */}
        {loading && (
          <div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Cargando testimonios"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-xl bg-white shadow-sm"
              >
                <div className="aspect-video bg-gray-200" />
                <div className="space-y-3 p-4">
                  <div className="h-5 w-3/4 rounded bg-gray-200" />
                  <div className="h-4 w-1/2 rounded bg-gray-200" />
                  <div className="h-4 w-1/3 rounded bg-gray-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Vacío */}
        {!loading && !error && items.length === 0 && (
          <div className="mx-auto max-w-xl rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-gray-900">
              {churchId !== undefined
                ? 'Esta iglesia todavía no tiene contenido publicado.'
                : 'Todavía no hay contenido de este tipo.'}
            </p>
            <p className="mt-2 text-sm text-gray-600">
              Prueba con otro filtro o vuelve más tarde: las iglesias publican
              nuevos testimonios cada semana.
            </p>
          </div>
        )}

        {/* Grid de contenido */}
        {!loading && !error && items.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ContentCard
                key={item.id}
                id={item.id}
                title={item.title}
                author_name={item.author_name ?? 'Anónimo'}
                church_name={item.church_name ?? ''}
                thumbnail_url={item.thumbnail_url ?? ''}
                likes={item.likes}
                duration_seconds={item.duration_seconds ?? 0}
                description={item.description}
                youtube_url={item.youtube_url}
                type={item.type}
                shares={item.shares}
              />
            ))}
          </div>
        )}

        {/* Cargar más */}
        {!loading && !error && items.length > 0 && (
          <div className="mt-8 text-center">
            {loadingMore ? (
              <p className="text-sm font-medium text-gray-500" aria-live="polite">
                Cargando más testimonios...
              </p>
            ) : hasMore ? (
              <button
                type="button"
                onClick={handleLoadMore}
                className="rounded-lg border border-indigo-600 bg-white px-6 py-2.5 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
              >
                Cargar más
              </button>
            ) : (
              <p className="text-sm text-gray-500">
                Ya viste todo el contenido disponible.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default Feed;
