import { useState, useEffect } from 'react'
import Swal from 'sweetalert2'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import Header from '../components/Header'
import Footer from '../components/Footer'
import '../styles/Community.css'

interface ProfileData {
  id: number
  full_name: string
  email: string
  role: string
  church_id?: number
  photo_url?: string
  bio?: string
  iglesia?: string
  ciudad?: string
}

interface RoleOption {
  id: number
  name: string
  slug: string
  color?: string
}

export default function MyProfile() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState<Partial<ProfileData>>({})
  // Phase 6D: rol dinámico (badge con color) y cambio de rol si los
  // permisos lo permiten. Todo depende de GET /users/me/permissions;
  // si el endpoint aún no existe, el perfil se muestra como antes.
  const [roleColor, setRoleColor] = useState<string | null>(null)
  const [roleDisplayName, setRoleDisplayName] = useState<string | null>(null)
  const [canChangeRole, setCanChangeRole] = useState(false)
  const [availableRoles, setAvailableRoles] = useState<RoleOption[]>([])
  const [changingRole, setChangingRole] = useState(false)

  useEffect(() => {
    if (user) {
      loadProfile()
      loadRoleInfo()
    }
  }, [user])

  /** Resuelve el color y el nombre visible del rol actual del usuario. */
  const loadRoleInfo = async () => {
    try {
      const data = await api.getMyPermissions()
      if (!data || data.success === false) return
      // El endpoint puede devolver { permissions: {...}, role: {...} }
      // o el mapa de permisos directamente; se aceptan ambas formas.
      const perms = data.permissions || data
      const roleInfo = data.role || null
      let color: string | null = roleInfo?.color || null
      let displayName: string | null = roleInfo?.name || null
      let rolesList: RoleOption[] = Array.isArray(data.roles) ? data.roles : []

      const mayChange =
        perms['roles.manage'] === true || data.can_change_role === true
      if (mayChange && rolesList.length === 0) {
        try {
          const rolesRes = await api.getRoles()
          rolesList = rolesRes.roles || rolesRes.data || []
        } catch {
          rolesList = []
        }
      }
      if (mayChange) {
        setCanChangeRole(true)
        setAvailableRoles(rolesList)
      }

      // Si el permiso no trajo el rol, buscarlo en la lista por slug/nombre.
      // Se usa user.role (AuthContext, disponible al instante) y no el
      // perfil, que todavía puede no haber cargado.
      if ((!color || !displayName) && rolesList.length > 0 && user?.role) {
        const match = rolesList.find(
          (r) => r.slug === user.role || r.name === user.role,
        )
        if (match) {
          color = color || match.color || null
          displayName = displayName || match.name || null
        }
      }
      if (color) setRoleColor(color)
      if (displayName) setRoleDisplayName(displayName)
    } catch (err) {
      // Endpoint aún no desplegado: el perfil se muestra sin badge de color.
      console.error('Error cargando permisos:', err)
    }
  }

  const handleChangeMyRole = async (roleId: number) => {
    if (!user || !roleId) return
    setChangingRole(true)
    try {
      await api.updateUserRole(user.id, roleId)
      await Swal.fire({
        icon: 'success',
        title: 'Rol actualizado',
        timer: 1500,
        showConfirmButton: false,
      })
      setRoleColor(null)
      setRoleDisplayName(null)
      loadProfile()
      loadRoleInfo()
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo cambiar el rol',
      })
    } finally {
      setChangingRole(false)
    }
  }

  const loadProfile = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch('https://viento-recio-api.onrender.com/users/me/profile', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (data.success) {
        setProfile(data.user)
        setFormData(data.user)
      }
    } catch (err) {
      console.error('Error cargando perfil:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveProfile = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const res = await fetch('https://viento-recio-api.onrender.com/users/me/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          photo_url: formData.photo_url,
          bio: formData.bio,
          iglesia: formData.iglesia,
          ciudad: formData.ciudad
        })
      })

      const data = await res.json()
      if (data.success) {
        setProfile(data.profile)
        setEditing(false)
        await Swal.fire({
          icon: 'success',
          title: '¡Perfil actualizado!',
          text: 'Tus cambios se han guardado exitosamente',
          timer: 1500,
          showConfirmButton: false
        })
      }
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo actualizar el perfil'
      })
    }
  }

  if (!user) {
    return (
      <div className="App">
        <Header />
        <div className="community-container">
          <div className="empty-state">
            <p>Debes iniciar sesión para ver tu perfil</p>
          </div>
        </div>
        <Footer />
      </div>
    )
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

  return (
    <div className="App">
      <Header />
      <div className="community-container">
        <div className="profile-container">
          {/* Header del perfil */}
          <div className="profile-header">
            <div className="profile-cover"></div>
            <div className="profile-info">
              <div className="profile-avatar">
                {profile?.photo_url ? (
                  <img src={profile.photo_url} alt={profile.full_name} />
                ) : (
                  <div className="avatar-placeholder">
                    {profile?.full_name?.charAt(0).toUpperCase() || '👤'}
                  </div>
                )}
              </div>
              <div className="profile-details">
                <h1>{profile?.full_name}</h1>
                {roleColor ? (
                  <p>
                    <span
                      style={{
                        display: 'inline-block',
                        background: roleColor,
                        color: 'white',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '999px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                      }}
                    >
                      {roleDisplayName || profile?.role}
                    </span>
                  </p>
                ) : (
                  <p className="profile-role">{profile?.role}</p>
                )}
                <p className="profile-church">{profile?.iglesia || 'Viento Recio'}</p>
                {!editing && (
                  <button
                    onClick={() => setEditing(true)}
                    style={{
                      marginTop: '1rem',
                      padding: '0.75rem 1.5rem',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                  >
                    ✏️ Editar Perfil
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Formulario editable */}
          {editing ? (
            <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '2rem', background: 'white', borderRadius: '12px' }}>
              <h2>Editar Perfil</h2>

              <div style={{ marginBottom: '1rem' }}>
                <label>Foto de Perfil (URL)</label>
                <input
                  type="text"
                  value={formData.photo_url || ''}
                  onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                  placeholder="https://ejemplo.com/foto.jpg"
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label>Biografía</label>
                <textarea
                  value={formData.bio || ''}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Cuéntanos sobre ti..."
                  rows={4}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label>Iglesia</label>
                <input
                  type="text"
                  value={formData.iglesia || ''}
                  onChange={(e) => setFormData({ ...formData, iglesia: e.target.value })}
                  placeholder="Nombre de tu iglesia"
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px' }}
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label>Ciudad</label>
                <input
                  type="text"
                  value={formData.ciudad || ''}
                  onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                  placeholder="Tu ciudad"
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  onClick={handleSaveProfile}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  ✅ Guardar Cambios
                </button>
                <button
                  onClick={() => setEditing(false)}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: '#e0e0e0',
                    color: '#333',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  ❌ Cancelar
                </button>
              </div>
            </div>
          ) : (
            /* Vista de perfil */
            <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '2rem', background: 'white', borderRadius: '12px' }}>
              <div style={{ marginBottom: '1rem' }}>
                <h3>Email</h3>
                <p>{profile?.email}</p>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <h3>Rol</h3>
                <p style={{ textTransform: 'capitalize' }}>{profile?.role}</p>
                {canChangeRole && availableRoles.length > 0 && (
                  <div style={{ marginTop: '0.5rem' }}>
                    <label htmlFor="change-my-role">Cambiar mi rol</label>
                    <select
                      id="change-my-role"
                      value={
                        availableRoles.find(
                          (r) =>
                            r.slug === profile?.role ||
                            r.name === profile?.role,
                        )?.id ?? ''
                      }
                      disabled={changingRole}
                      onChange={(e) => {
                        const next = Number(e.target.value)
                        if (next) handleChangeMyRole(next)
                      }}
                      style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '8px' }}
                    >
                      <option value="">Elegir rol…</option>
                      {availableRoles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {profile?.bio && (
                <div style={{ marginBottom: '1rem' }}>
                  <h3>Biografía</h3>
                  <p>{profile.bio}</p>
                </div>
              )}

              {profile?.iglesia && (
                <div style={{ marginBottom: '1rem' }}>
                  <h3>Iglesia</h3>
                  <p>{profile.iglesia}</p>
                </div>
              )}

              {profile?.ciudad && (
                <div style={{ marginBottom: '1rem' }}>
                  <h3>Ciudad</h3>
                  <p>{profile.ciudad}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  )
}
