import { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Header'
import Footer from '../components/Footer'
import '../styles/Community.css'

interface Post {
  id: number
  user_id: number
  content: string
  tipo: 'testimonio' | 'reflexion' | 'foto' | 'oracion'
  image_url?: string
  created_at: string
  full_name?: string
  email?: string
  likes_count?: number | string
  comments_count?: number | string
}

export default function Community() {
  const { user } = useAuth()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [newPostContent, setNewPostContent] = useState('')
  const [newPostType, setNewPostType] = useState('testimonio')
  const [newPostImage, setNewPostImage] = useState<File | null>(null)
  // Force rebuild v2

  useEffect(() => {
    if (user) {
      loadPosts()
    }
  }, [user])

  const loadPosts = async () => {
    try {
      setLoading(true)
      const res = await fetch('https://viento-recio-api.onrender.com/posts')
      const data = await res.json()
      if (data.success) {
        setPosts(data.posts || [])
      }
    } catch (err) {
      console.error('Error cargando posts:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async (postId: number) => {
    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        Swal.fire({
          icon: 'warning',
          title: 'Sin sesión',
          text: 'Debes iniciar sesión para dar amén'
        })
        return
      }

      const res = await fetch(`https://viento-recio-api.onrender.com/posts/${postId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await res.json()
      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: '¡Amén!',
          text: 'Has dado amén a este post',
          timer: 1500,
          showConfirmButton: false
        })
        loadPosts()
      } else {
        console.error('Error:', data)
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: data.error || 'No se pudo dar amén'
        })
      }
    } catch (err) {
      console.error('Error al dar like:', err)
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'Verifica tu conexión a internet'
      })
    }
  }

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newPostContent.trim() || !user) return

    try {
      const token = localStorage.getItem('auth_token')
      if (!token) {
        Swal.fire({
          icon: 'warning',
          title: 'Sin sesión',
          text: 'Debes iniciar sesión para crear posts'
        })
        return
      }

      const res = await fetch('https://viento-recio-api.onrender.com/posts/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          content: newPostContent,
          tipo: newPostType,
          image_url: null
        })
      })

      const data = await res.json()

      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: '¡Publicado!',
          text: 'Tu post ha sido publicado exitosamente',
          timer: 1500,
          showConfirmButton: false
        })
        setNewPostContent('')
        setNewPostType('testimonio')
        loadPosts()
      } else {
        console.error('Error en respuesta:', data)
        Swal.fire({
          icon: 'error',
          title: 'Error al publicar',
          text: data.error || 'No se pudo publicar el post'
        })
      }
    } catch (err) {
      console.error('Error creando post:', err)
      Swal.fire({
        icon: 'error',
        title: 'Error de conexión',
        text: 'No se pudo conectar con el servidor. Verifica tu conexión.'
      })
    }
  }

  if (!user) {
    return (
      <div className="App">
        <Header />
        <div className="community-container">
          <div className="empty-state">
            <p>Debes iniciar sesión para ver la comunidad</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="App">
      <Header />
      <div className="community-container">
        <div className="community-main">
          {/* Barra lateral - crear post */}
          <aside className="community-sidebar">
            <div className="create-post-card">
              <h3>¿Qué quieres compartir?</h3>
              <form onSubmit={handleCreatePost}>
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Comparte tu testimonio, reflexión o momento de fe..."
                  rows={4}
                />
                <select value={newPostType} onChange={(e) => setNewPostType(e.target.value)}>
                  <option value="testimonio">📖 Testimonio</option>
                  <option value="reflexion">💭 Reflexión</option>
                  <option value="foto">📸 Foto</option>
                  <option value="oracion">🙏 Oración</option>
                </select>
                <button type="submit" className="btn-primary">
                  Publicar
                </button>
              </form>
            </div>

            {/* Estadísticas */}
            <div className="stats-card">
              <div className="stat">
                <span className="stat-label">Posts</span>
                <span className="stat-value">{posts.length}</span>
              </div>
              <div className="stat">
                <span className="stat-label">Hermanos</span>
                <span className="stat-value">42</span>
              </div>
            </div>
          </aside>

          {/* Feed principal */}
          <main className="community-feed">
            <h1>🕊️🕊️ COMUNIDAD VIENTO RECIO - DESPLEGADO CORRECTAMENTE 🕊️🕊️</h1>
            <p className="feed-description">Comparte tus testimonios, reflexiones y momentos de fe con la comunidad</p>

            {loading ? (
              <div className="loading">Cargando posts...</div>
            ) : posts.length === 0 ? (
              <div className="empty-state">
                <p>No hay posts aún. ¡Sé el primero en compartir!</p>
              </div>
            ) : (
              <div className="posts-list">
                {posts.map((post) => (
                  <div key={post.id} className="post-card">
                    {/* Header del post */}
                    <div className="post-header">
                      <div className="post-author">
                        <div className="avatar">
                          {post.full_name?.charAt(0).toUpperCase() || '👤'}
                        </div>
                        <div>
                          <h4>{post.full_name || 'Anónimo'}</h4>
                          <span className="post-type">
                            {post.tipo === 'testimonio' && '📖'}
                            {post.tipo === 'reflexion' && '💭'}
                            {post.tipo === 'foto' && '📸'}
                            {post.tipo === 'oracion' && '🙏'}
                            {' '}
                            {post.tipo.charAt(0).toUpperCase() + post.tipo.slice(1)}
                          </span>
                        </div>
                      </div>
                      <span className="post-date">
                        {new Date(post.created_at).toLocaleDateString('es-ES')}
                      </span>
                    </div>

                    {/* Contenido */}
                    <div className="post-content">
                      <p>{post.content}</p>
                      {post.image_url && (
                        <img src={post.image_url} alt="Post" className="post-image" />
                      )}
                    </div>

                    {/* Interacción */}
                    <div className="post-actions">
                      <button
                        className="action-btn"
                        onClick={() => handleLike(post.id)}
                      >
                        🙏 Amén ({post.likes_count || 0})
                      </button>
                      <button className="action-btn">
                        💬 Comentar ({post.comments_count || 0})
                      </button>
                      <button className="action-btn">📤 Compartir</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>

          {/* Sidebar derecho - hermanos sugeridos */}
          <aside className="community-suggestions">
            <h3>Hermanos Sugeridos</h3>
            <div className="suggestions-list">
              <p className="text-muted">Próximamente: descubre otros hermanos</p>
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  )
}
