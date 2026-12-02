import { useCallback, useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { FiGlobe, FiMapPin, FiPhone, FiUser } from 'react-icons/fi';
import { FaYoutube } from 'react-icons/fa';
import { api } from '../services/api';

/** Iglesia tal como la devuelve GET /churches. */
export interface Church {
  id: number;
  name: string;
  slug?: string;
  city: string;
  country?: string;
  pastor_name?: string;
  phone?: string;
  latitude?: number;
  longitude?: number;
  website?: string;
  youtube_channel?: string;
  created_at?: string;
}

interface ChurchListResponse {
  success: boolean;
  data?: Church[];
  churches?: Church[];
  total?: number;
  error?: string;
}

const PAGE_SIZE = 20;

/**
 * Directorio de iglesias (GET /churches) en vista de lista.
 * Filtro por ciudad (selector con las ciudades de los resultados),
 * paginación con "Cargar más" y estados de carga, error y vacío.
 * Cada tarjeta enlaza al Feed filtrado por esa iglesia.
 * La latitud/longitud se guarda para el mapa futuro; no se muestra.
 */
export const Churches: FC = () => {
  const [city, setCity] = useState<string>('all');
  const [churches, setChurches] = useState<Church[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const requestIdRef = useRef(0);

  const loadPage = useCallback(
    async (selectedCity: string, offset: number, append: boolean) => {
      const requestId = ++requestIdRef.current;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }
      try {
        const response = (await api.getChurches({
          city: selectedCity === 'all' ? undefined : selectedCity,
          limit: PAGE_SIZE,
          offset,
        })) as ChurchListResponse;

        // Ignorar respuestas de peticiones ya superadas (cambio de ciudad).
        if (requestId !== requestIdRef.current) return;

        if (!response?.success) {
          throw new Error(response?.error ?? 'La API no devolvió datos.');
        }
        // Render devuelve { churches: [...] }; Netlify devolvía { data: [...] }.
        const page = response.churches ?? response.data ?? [];
        setChurches((current) => (append ? [...current, ...page] : page));
        setCities((current) => {
          const merged = new Set(current);
          page.forEach((church) => {
            if (church.city) merged.add(church.city);
          });
          return [...merged].sort((a, b) => a.localeCompare(b, 'es'));
        });
        if (typeof response.total === 'number') {
          setTotal(response.total);
          setHasMore(offset + page.length < response.total);
        } else {
          setHasMore(page.length === PAGE_SIZE);
        }
        setError(null);
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        console.error('Error al cargar las iglesias:', err);
        setError(
          'No pudimos cargar las iglesias. Revisa tu conexión e inténtalo de nuevo.',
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
    setChurches([]);
    setCities([]);
    setTotal(null);
    setHasMore(false);
    void loadPage(city, 0, false);
  }, [city, loadPage]);

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    void loadPage(city, churches.length, true);
  };

  return (
    <section className="bg-gray-50">
      {/* Hero */}
      <div className="bg-indigo-600 px-4 py-12 text-center sm:py-16">
        <h1 className="mx-auto max-w-3xl text-3xl font-bold text-white sm:text-4xl">
          Iglesias de la red
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-indigo-100 sm:text-lg">
          Encuentra una iglesia cerca de ti y mira los testimonios que
          comparte con la red.
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Filtro por ciudad */}
        <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
          <label
            htmlFor="church-city-filter"
            className="text-sm font-medium text-gray-700"
          >
            Ciudad
          </label>
          <select
            id="church-city-filter"
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-indigo-600 focus:outline-none"
          >
            <option value="all">Todas las ciudades</option>
            {cities.map((cityName) => (
              <option key={cityName} value={cityName}>
                {cityName}
              </option>
            ))}
          </select>
        </div>

        {total !== null && !loading && !error && churches.length > 0 && (
          <p className="mb-4 text-center text-sm text-gray-500">
            {total} {total === 1 ? 'iglesia' : 'iglesias'} en la red
          </p>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="mb-4 font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => void loadPage(city, 0, false)}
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
            aria-label="Cargando iglesias"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-xl bg-white p-5 shadow-sm"
              >
                <div className="mb-3 h-6 w-2/3 rounded bg-gray-200" />
                <div className="mb-2 h-4 w-1/2 rounded bg-gray-200" />
                <div className="h-4 w-1/3 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        )}

        {/* Vacío */}
        {!loading && !error && churches.length === 0 && (
          <div className="mx-auto max-w-xl rounded-xl bg-white p-8 text-center shadow-sm">
            <p className="text-lg font-semibold text-gray-900">
              Todavía no hay iglesias en esta ciudad.
            </p>
            <p className="mt-2 text-sm text-gray-600">
              Prueba con otra ciudad o vuelve más tarde: la red sigue
              creciendo.
            </p>
          </div>
        )}

        {/* Lista de iglesias */}
        {!loading && !error && churches.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {churches.map((church) => (
              <article
                key={church.id}
                className="flex flex-col rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <h3 className="mb-1 text-lg font-bold text-gray-900">
                  {church.name}
                </h3>
                <p className="mb-3 flex items-center gap-1.5 text-sm text-gray-600">
                  <FiMapPin className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  {church.city}
                  {church.country ? `, ${church.country}` : ''}
                </p>

                <div className="mb-4 space-y-2 text-sm text-gray-700">
                  {church.pastor_name && (
                    <p className="flex items-center gap-1.5">
                      <FiUser className="h-4 w-4 text-gray-400" aria-hidden="true" />
                      Pastor: {church.pastor_name}
                    </p>
                  )}
                  {church.phone && (
                    <p className="flex items-center gap-1.5">
                      <FiPhone className="h-4 w-4 text-gray-400" aria-hidden="true" />
                      <a
                        href={`tel:${church.phone.replace(/[\s()-]/g, '')}`}
                        className="hover:text-indigo-600"
                      >
                        {church.phone}
                      </a>
                    </p>
                  )}
                  {church.website && (
                    <p className="flex items-center gap-1.5">
                      <FiGlobe className="h-4 w-4 text-gray-400" aria-hidden="true" />
                      <a
                        href={church.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate hover:text-indigo-600"
                      >
                        Sitio web
                      </a>
                    </p>
                  )}
                  {church.youtube_channel && (
                    <p className="flex items-center gap-1.5">
                      <FaYoutube className="h-4 w-4 text-red-600" aria-hidden="true" />
                      <a
                        href={church.youtube_channel}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="truncate hover:text-indigo-600"
                      >
                        Canal de YouTube
                      </a>
                    </p>
                  )}
                </div>

                <Link
                  to={`/?church=${church.id}&churchName=${encodeURIComponent(church.name)}`}
                  className="mt-auto rounded-lg border border-indigo-600 bg-white px-4 py-2 text-center text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
                >
                  Ver testimonios
                </Link>
              </article>
            ))}
          </div>
        )}

        {/* Cargar más */}
        {!loading && !error && churches.length > 0 && (
          <div className="mt-8 text-center">
            {loadingMore ? (
              <p className="text-sm font-medium text-gray-500" aria-live="polite">
                Cargando más iglesias...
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
                Ya viste todas las iglesias disponibles.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default Churches;
