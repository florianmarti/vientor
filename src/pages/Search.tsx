import { useState } from 'react'
import Swal from 'sweetalert2'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Header'
import Footer from '../components/Footer'
import '../styles/Community.css'

interface SearchResult {
  id: number
  full_name: string
  email: string
  church_id?: number
  role: string
  photo_url?: string
  bio?: string
  iglesia?: string
  ciudad?: string
  posts_count: number
  followers_count: number
}

export default function Search() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Búsqueda vacía',
        text: 'Ingresa un nombre, email o iglesia para buscar'
      })
      return
    }

    try {
      setLoading(true)
      setSearched(true)

      const res = await fetch(
        `https://viento-recio-api.onrender.com/users/search?q=${encodeURIComponent(searchQuery)}&limit=20`
      )
      const data = await res.json()

      if (data.success) {
        setResults(data.users || [])
        if (data.users.length === 0) {
          Swal.fire({
            icon: 'info',
            title: 'Sin resultados',
            text: `No encontramos hermanos que coincidan con "${searchQuery}"`
          })
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error en búsqueda',
          text: data.error || 'No se pudo realizar la búsqueda'
        })
      }
    } catch (err) {
      console.error('Error buscando:', err)
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'No se pudo conectar con el servidor'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFollow = async (userId: number) => {
    if (!user) {
      Swal.fire({
        icon: 'warning',
        title: 'Sin sesión',
        text: 'Debes iniciar sesión para seguir a otros hermanos'
      })
      return
    }

    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch(`https://viento-recio-api.onrender.com/users/${userId}/follow`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })

      const data = await res.json()
      if (data.success) {
        Swal.fire({
          icon: 'success',
          title: '¡Siguiendo!',
          text: 'Ahora sigues a este hermano',
          timer: 1500,
          showConfirmButton: false
        })
        // Actualizar resultado
        setResults(results.map(r =>
          r.id === userId ? { ...r, followers_count: r.followers_count + 1 } : r
        ))
      }
    } catch (err) {
      console.error('Error:', err)
      Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo seguir' })
    }
  }

  return (
    <div className="App">
      <Header />
      <div className="community-container">
        <div className="community-main" style={{ gridTemplateColumns: '1fr' }}>
          <main className="community-feed">
            <h1>🔍 Buscar Hermanos</h1>
            <p className="feed-description">Encuentra y conecta con otros hermanos de la comunidad</p>

            {/* Formulario de búsqueda */}
            <form onSubmit={handleSearch} style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Busca por nombre, email o iglesia..."
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '8px',
                    fontSize: '1rem'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  Buscar
                </button>
              </div>
            </form>

            {/* Resultados */}
            {loading ? (
              <div className="loading">Buscando hermanos...</div>
            ) : searched ? (
              results.length > 0 ? (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {results.map((user) => (
                    <div
                      key={user.id}
                      style={{
                        background: 'white',
                        borderRadius: '12px',
                        padding: '1.5rem',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flex: 1 }}>
                        <div
                          style={{
                            width: '60px',
                            height: '60px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.5rem',
                            fontWeight: 'bold'
                          }}
                        >
                          {user.full_name?.charAt(0).toUpperCase() || '👤'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <h3 style={{ margin: '0 0 0.25rem 0' }}>{user.full_name}</h3>
                          <p style={{ margin: '0 0 0.5rem 0', color: '#666', fontSize: '0.9rem' }}>
                            {user.iglesia && `${user.iglesia} • `}
                            {user.ciudad || 'Sin ubicación'}
                          </p>
                          {user.bio && (
                            <p style={{ margin: 0, color: '#888', fontSize: '0.85rem' }}>
                              {user.bio}
                            </p>
                          )}
                          <div style={{ marginTop: '0.5rem', color: '#999', fontSize: '0.85rem' }}>
                            📄 {user.posts_count} posts • 👥 {user.followers_count} seguidores
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => navigate(`/profile/${user.id}`)}
                          style={{
                            padding: '0.5rem 1rem',
                            background: '#f0f0f0',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                          }}
                        >
                          Ver perfil
                        </button>
                        {user.id !== user.id && (
                          <button
                            onClick={() => handleFollow(user.id)}
                            style={{
                              padding: '0.5rem 1rem',
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontSize: '0.9rem'
                            }}
                          >
                            Seguir
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <p>No encontramos resultados para "{searchQuery}"</p>
                </div>
              )
            ) : (
              <div className="empty-state">
                <p>Busca hermanos para conectar con la comunidad</p>
              </div>
            )}
          </main>
        </div>
      </div>
      <Footer />
    </div>
  )
}
