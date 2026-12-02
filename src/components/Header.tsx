import { useState } from 'react';
import type { FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiLogOut, FiMenu, FiWind, FiX } from 'react-icons/fi';
import { LeadModal } from './LeadModal';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { label: 'Feed', href: '#feed' },
  { label: 'Iglesias', href: '#iglesias' },
  { label: 'Contacto', href: '#contacto' },
] as const;

/**
 * Header global de Viento Recio.
 * Logo, navegación (Feed / Iglesias / Contacto), CTA de captación de
 * leads y menú móvil. Sticky y mobile-first con clases Tailwind.
 *
 * El CTA abre el LeadModal (POST /add-lead) en lugar de navegar.
 * El enlace a #iglesias aún no tiene destino: lo tendrá cuando
 * se cree ChurchesPage.
 */
export const Header: FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setMobileMenuOpen(false);

  const openLeadModal = () => setLeadModalOpen(true);

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const firstName = user?.full_name?.split(' ')[0] ?? user?.email;

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        {/* Logo */}
        <a href="#feed" className="flex items-center gap-2" onClick={closeMenu}>
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <FiWind className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold text-indigo-600 sm:text-2xl">
            Viento Recio
          </span>
        </a>

        {/* Navegación escritorio */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Navegación principal">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-gray-700 transition hover:text-indigo-600"
            >
              {link.label}
            </a>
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
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={closeMenu}
                  className="block rounded-lg px-3 py-2 text-base font-medium text-gray-700 transition hover:bg-gray-50 hover:text-indigo-600"
                >
                  {link.label}
                </a>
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
