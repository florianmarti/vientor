import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Header from '../components/Header'
import Footer from '../components/Footer'
import '../styles/Community.css'

interface UserProfile {
  id: number
  full_name: string
  email: string
  church_id: number
  role: string
  profile?: {
    photo_url?: string
    bio?: string
    iglesia?: string
    ciudad?: string
    rol?: string
  }
  _count?: {
    posts: number
    followers: number
    following: number
  }
}

interface Post {
  id: number
  content: string
  tipo: string
  image_url?: string
  created_at: string
  _count?: {
    likes: number
    comments: number
  }
}

export default function UserProfile() {
  const { userId } = useParams<{ userId: string }>()
  const { user: currentUser } = useAuth()
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [userPosts, setUserPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)

  useEffect(() => {
    if (userId) {
      loadUserProfile()
      loadUserPosts()
    }
  }, [userId])

  const loadUserProfile = async () => {
    try {
      const res = await fetch(`https://viento-recio-api.onrender.com/users/${userId}/profile`)
      const data = await res.json()
      if (data.success) {
        setUserProfile(data.user)
      }
    } catch (err) {
      console.error('Error cargando perfil:', err)
    }
  }

  const loadUserPosts = async () => {
    try {
      setLoading(true)
      const res = await fetch(
        `https://viento-recio-api.onrender.com/posts?user_id=${userId}`
      )
      const data = await res.json()
      if (data.success) {
        setUserPosts(data.posts || [])
      }
    } catch (err) {
      console.error('Error cargando posts:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleFollowToggle = async () => {
    try {
      const res = await fetch(
        `https://viento-recio-api.onrender.com/users/${userId}/follow`,
        {
          method: isFollowing ? 'DELETE' : 'POST',
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      )
      const data = await res.json()
      if (data.success) {
        setIsFollowing(!isFollowing)
      }
    } catch (err) {
      console.error('Error en follow:', err)
    }
  }

  if (loading) {
    return (
      <div className="App">
        <Header />
        <div className="loading">Cargando perfil...</div>
        <Footer />
      </div>
    )
  }

  if (!userProfile) {
    return (
      <div className="App">
        <Header />
        <div className="empty-state">
          <p>Perfil no encontrado</p>
        </div>
        <Footer />
      </div>
    )
  }

  const isOwnProfile = currentUser?.id === userProfile.id

  return (
    <div className="App">
      <Header />
      <div className="profile-container">
        {/* Header del perfil */}
        <div className="profile-header">
          <div className="profile-cover"></div>
          <div className="profile-info">
            <div className="profile-avatar">
              {userProfile.profile?.photo_url ? (
                <img src={userProfile.profile.photo_url} alt={userProfile.full_name} />
              ) : (
                <div className="avatar-placeholder">
                  {userProfile.full_name?.charAt(0).toUpperCase() || '👤'}
                </div>
              )}
            </div>
            <div className="profile-details">
              <h1>{userProfile.full_name}</h1>
              <p className="profile-role">
                {userProfile.profile?.rol || 'Hermano/a de Fe'}
              </p>
              <p className="profile-church">
                {userProfile.profile?.iglesia || 'Viento Recio'}
                {userProfile.profile?.ciudad && ` • ${userProfile.profile.ciudad}`}
              </p>
              {userProfile.profile?.bio && (
                <p className="profile-bio">{userProfile.profile.bio}</p>
              )}

              {!isOwnProfile && currentUser && (
                <button
                  className={`btn-follow ${isFollowing ? 'following' : ''}`}
                  onClick={handleFollowToggle}
                >
                  {isFollowing ? '✓ Siguiendo' : '+ Seguir'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Estadísticas */}
        <div className="profile-stats">
          <div className="stat-item">
            <span className="stat-number">{userProfile._count?.posts || 0}</span>
            <span className="stat-label">Posts</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{userProfile._count?.followers || 0}</span>
            <span className="stat-label">Seguidores</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{userProfile._count?.following || 0}</span>
            <span className="stat-label">Siguiendo</span>
          </div>
        </div>

        {/* Posts del usuario */}
        <div className="profile-posts">
          <h2>Mis Contribuciones</h2>
          {userPosts.length === 0 ? (
            <div className="empty-state">
              <p>No hay posts aún</p>
            </div>
          ) : (
            <div className="posts-list">
              {userPosts.map((post) => (
                <div key={post.id} className="post-card">
                  <div className="post-content">
                    <span className="post-type-badge">
                      {post.tipo === 'testimonio' && '📖'}
                      {post.tipo === 'reflexion' && '💭'}
                      {post.tipo === 'foto' && '📸'}
                      {post.tipo === 'oracion' && '🙏'}
                      {' '}
                      {post.tipo.charAt(0).toUpperCase() + post.tipo.slice(1)}
                    </span>
                    <p>{post.content}</p>
                    {post.image_url && (
                      <img src={post.image_url} alt="Post" className="post-image" />
                    )}
                  </div>
                  <div className="post-footer">
                    <span className="post-date">
                      {new Date(post.created_at).toLocaleDateString('es-ES')}
                    </span>
                    <span className="post-interactions">
                      🙏 {post._count?.likes || 0} • 💬 {post._count?.comments || 0}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  )
}
