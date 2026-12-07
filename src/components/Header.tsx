import { useState } from 'react';
import type { FC, MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { LeadModal } from './LeadModal';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Feed', to: '/#feed' },
  { label: 'Iglesias', to: '/iglesias' },
  { label: 'Contacto', to: '/#contacto' },
] as const;

/**
 * Header global de Viento Recio.
 * Logo, navegación (Feed / Iglesias / Contacto), CTA de captación de
 * leads y menú móvil. Sticky y mobile-first con clases Tailwind.
 *
 * El CTA abre el LeadModal (POST /add-lead) en lugar de navegar.
 * "Iglesias" va a la ruta /iglesias; "Feed" y "Contacto" van a la
 * home con su sección (/#feed, /#contacto) y funcionan desde
 * cualquier ruta.
 */
export const Header: FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setMobileMenuOpen(false);

  const openLeadModal = () => setLeadModalOpen(true);

  // Enlace a una sección de la home: si ya estamos en la home, el Link
  // no cambia de ruta y hay que desplazarse a mano; si no, navega a /#…
  // y ScrollToHash (App.tsx) hace el desplazamiento.
  const handleAnchorClick = (
    event: MouseEvent<HTMLAnchorElement>,
    to: string,
  ) => {
    if (to.startsWith('/#') && window.location.pathname === '/') {
      event.preventDefault();
      document.querySelector(to.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      closeMenu();
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const firstName = user?.full_name?.split(' ')[0] ?? user?.email;

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <Link
          to="/#feed"
          className="flex items-center gap-2"
          onClick={(event) => handleAnchorClick(event, '/#feed')}
        >
          <img
            src="/logo.png"
            alt="Viento Recio"
            className="h-10 w-10 object-contain"
          />
          <span className="text-xl font-bold text-gray-900 sm:text-2xl">
            Viento Recio
          </span>
        </Link>

        {/* Navegación escritorio */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Navegación principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={(event) => handleAnchorClick(event, link.to)}
              className="text-sm font-medium text-gray-700 transition hover:text-indigo-600"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* CTA escritorio */}
        <button
          type="button"
          onClick={openLeadModal}
          className="hidden rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 md:inline-block"
        >
          Quiero conocer a Jesús
        </button>

        {/* Sesión (escritorio) */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="max-w-32 truncate text-sm font-medium text-gray-700">
                {firstName}
              </span>
              {user.role === 'admin' && (
                <Link
                  to="/dashboard/admin"
                  className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-purple-700"
                >
                  Panel Admin
                </Link>
              )}
              {(user.role === 'admin' || user.role === 'pastor') && (
                <Link
                  to="/dashboard/leads"
                  className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-purple-700"
                >
                  Leads
                </Link>
              )}
              {user.role === 'pastor' && (
                <Link
                  to="/dashboard/pastor"
                  className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-purple-700"
                >
                  Mi Centro
                </Link>
              )}
              <Link
                to="/community"
                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                Comunidad
              </Link>
              <Link
                to="/search"
                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                🔍 Buscar
              </Link>
              <Link
                to="/profile"
                className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                👤 Mi Perfil
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-indigo-300 hover:text-indigo-600"
              >
                <FiLogOut className="h-4 w-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-indigo-300 hover:text-indigo-600"
            >
              Iniciar sesión
            </Link>
          )}
        </div>

        {/* Botón menú móvil */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg p-2 text-gray-700 transition hover:bg-gray-100 md:hidden"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <FiX className="h-6 w-6" aria-hidden="true" />
          ) : (
            <FiMenu className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Menú móvil */}
      {mobileMenuOpen && (
        <nav
          className="border-t border-gray-100 bg-white px-4 pb-4 pt-2 md:hidden"
          aria-label="Menú móvil"
        >
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  onClick={(event) => handleAnchorClick(event, link.to)}
                  className="block rounded-lg px-3 py-2 text-base font-medium text-gray-700 transition hover:bg-gray-50 hover:text-indigo-600"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              closeMenu();
              openLeadModal();
            }}
            className="mt-3 block w-full rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Quiero conocer a Jesús
          </button>

          {/* Sesión (móvil) */}
          {user ? (
            <>
              <p className="mt-3 px-3 text-sm font-medium text-gray-700">
                {firstName}
              </p>
              {user.role === 'admin' && (
                <Link
                  to="/dashboard/admin"
                  onClick={closeMenu}
                  className="mt-2 block rounded-lg bg-purple-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-purple-700"
                >
                  Panel Admin
                </Link>
              )}
              {(user.role === 'admin' || user.role === 'pastor') && (
                <Link
                  to="/dashboard/leads"
                  onClick={closeMenu}
                  className="mt-2 block rounded-lg bg-purple-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-purple-700"
                >
                  Leads
                </Link>
              )}
              {user.role === 'pastor' && (
                <Link
                  to="/dashboard/pastor"
                  onClick={closeMenu}
                  className="mt-2 block rounded-lg bg-purple-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-purple-700"
                >
                  Mi Centro
                </Link>
              )}
              <Link
                to="/community"
                onClick={closeMenu}
                className="mt-2 block rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                Comunidad
              </Link>
              <Link
                to="/search"
                onClick={closeMenu}
                className="mt-2 block rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                🔍 Buscar
              </Link>
              <Link
                to="/profile"
                onClick={closeMenu}
                className="mt-2 block rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                👤 Mi Perfil
              </Link>
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  void handleLogout();
                }}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:border-indigo-300 hover:text-indigo-600"
              >
                <FiLogOut className="h-4 w-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={closeMenu}
              className="mt-3 block rounded-lg border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-700 transition hover:border-indigo-300 hover:text-indigo-600"
            >
              Iniciar sesión
            </Link>
          )}
        </nav>
      )}

      <LeadModal isOpen={leadModalOpen} onClose={() => setLeadModalOpen(false)} />
    </header>
  );
};

export default Header;
