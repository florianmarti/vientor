import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiLogOut, FiChevronDown } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'

export default function UserMenu() {
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (!user) {
    return (
      <Link
        to="/login"
        className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-indigo-300 hover:text-indigo-600"
      >
        Iniciar sesión
      </Link>
    )
  }

  const firstName = user.full_name?.split(' ')[0] ?? user.email
  const initials = user.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase() ?? 'U'

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
      >
        {/* Avatar */}
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
          {initials}
        </div>
        {/* Nombre */}
        <span className="hidden sm:inline max-w-xs truncate">{firstName}</span>
        {/* Chevron */}
        <FiChevronDown
          className={`h-4 w-4 transition ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-lg border border-gray-200 bg-white shadow-lg z-50">
          {/* Header del dropdown */}
          <div className="border-b border-gray-100 px-4 py-3">
            <p className="text-sm font-semibold text-gray-900">{user.full_name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
            <p className="mt-1 inline-block rounded-full bg-indigo-100 px-2 py-1 text-xs font-medium text-indigo-700 capitalize">
              {user.role}
            </p>
          </div>

          {/* Menu items */}
          <nav className="py-2">
            {/* Mi Perfil */}
            <Link
              to="/profile"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
            >
              👤 Mi Perfil
            </Link>

            {/* Comunidad */}
            <Link
              to="/community"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
            >
              🕊️ Comunidad
            </Link>

            {/* Buscar */}
            <Link
              to="/search"
              onClick={() => setIsOpen(false)}
              className="block px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
            >
              🔍 Buscar
            </Link>

            {/* Divisor */}
            {(user.role === 'admin' || user.role === 'pastor') && (
              <>
                <div className="my-2 border-t border-gray-100" />

                {/* Leads (admin, pastor) */}
                {(user.role === 'admin' || user.role === 'pastor') && (
                  <Link
                    to="/dashboard/leads"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
                  >
                    📋 Leads
                  </Link>
                )}

                {/* Roles (admin, pastor) */}
                {(user.role === 'admin' || user.role === 'pastor') && (
                  <Link
                    to="/dashboard/roles"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
                  >
                    👥 Roles
                  </Link>
                )}

                {/* Mi Centro (pastor) */}
                {user.role === 'pastor' && (
                  <Link
                    to="/dashboard/pastor"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
                  >
                    🏘️ Mi Centro
                  </Link>
                )}

                {/* Panel Admin (admin) */}
                {user.role === 'admin' && (
                  <Link
                    to="/dashboard/admin"
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
                  >
                    ⚙️ Panel Admin
                  </Link>
                )}
              </>
            )}

            {/* Divisor final */}
            <div className="my-2 border-t border-gray-100" />

            {/* Cerrar sesión */}
            <button
              onClick={async () => {
                await logout()
                setIsOpen(false)
              }}
              className="w-full px-4 py-2 text-left text-sm text-red-600 transition hover:bg-red-50 flex items-center gap-2"
            >
              <FiLogOut className="h-4 w-4" />
              Cerrar sesión
            </button>
          </nav>
        </div>
      )}
    </div>
  )
}
