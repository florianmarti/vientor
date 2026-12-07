// Phase 6D - Gestión de Roles Dinámicos
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';
import {
  BASE_ROLE_SLUGS,
  DEFAULT_PERMISSIONS,
  PERMISSION_KEYS,
  PERMISSION_LABELS,
  ROLE_COLORS,
  isBaseRole,
  slugify,
} from '../utils/roles';
import type { Role } from '../utils/roles';
import './Dashboard.css';

type Tab = 'roles' | 'invitar' | 'usuarios';

interface ChurchUser {
  id: number;
  email: string;
  full_name?: string;
  role?: string | { id?: number; name?: string; slug?: string };
  role_id?: number;
  role_name?: string;
}

interface SessionInvite {
  email: string;
  role_id: number;
  role_name: string;
  created_at: string;
  status: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function roleDisplayName(user: ChurchUser, roles: Role[]): string {
  if (typeof user.role === 'object' && user.role?.name) return user.role.name;
  if (user.role_name) return user.role_name;
  if (typeof user.role === 'string' && user.role) return user.role;
  const byId = roles.find((r) => r.id === user.role_id);
  if (byId) return byId.name;
  return 'Sin rol';
}

function roleIdOf(user: ChurchUser, roles: Role[]): number | undefined {
  if (typeof user.role === 'object' && user.role?.id) return user.role.id;
  if (user.role_id) return user.role_id;
  if (typeof user.role === 'string') {
    return roles.find((r) => r.slug === user.role || r.name === user.role)?.id;
  }
  return undefined;
}

export default function RolesManagement() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>('roles');
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [backendReady, setBackendReady] = useState(true);

  // Form de rol (crear/editar)
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleName, setRoleName] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [roleColor, setRoleColor] = useState(ROLE_COLORS[0]);
  const [rolePermissions, setRolePermissions] = useState<Record<string, boolean>>({
    ...DEFAULT_PERMISSIONS,
  });
  const [savingRole, setSavingRole] = useState(false);

  // Invitar
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRoleId, setInviteRoleId] = useState<number | ''>('');
  const [inviting, setInviting] = useState(false);
  const [sessionInvites, setSessionInvites] = useState<SessionInvite[]>([]);

  // Usuarios
  const [users, setUsers] = useState<ChurchUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState(false);

  const canAccess = !!user && (user.role === 'pastor' || user.role === 'admin');

  useEffect(() => {
    if (!canAccess) {
      navigate('/login');
      return;
    }
    loadRoles();
  }, [user, navigate]);

  useEffect(() => {
    if (tab === 'usuarios' && canAccess) loadUsers();
  }, [tab]);

  async function loadRoles() {
    try {
      const res = await api.getRoles();
      if (res && res.success === false) {
        // Endpoint aún no desplegado en Render (404 "Route not found").
        setBackendReady(false);
        setRoles([]);
        return;
      }
      setBackendReady(true);
      const list: Role[] = res.roles || res.data || [];
      setRoles(list);
    } catch (err) {
      console.error('Error cargando roles:', err);
      setBackendReady(false);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers() {
    setUsersLoading(true);
    setUsersError(false);
    try {
      const res = await api.getChurchUsers(user?.church_id || 1);
      if (res && res.success === false) {
        setUsersError(true);
        setUsers([]);
        return;
      }
      setUsers(res.users || res.data || []);
    } catch (err) {
      console.error('Error cargando usuarios:', err);
      setUsersError(true);
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  }

  function openCreateRole() {
    setEditingRole(null);
    setRoleName('');
    setRoleDescription('');
    setRoleColor(ROLE_COLORS[0]);
    setRolePermissions({ ...DEFAULT_PERMISSIONS });
    setShowRoleForm(true);
  }

  function openEditRole(role: Role) {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleDescription(role.description || '');
    setRoleColor(role.color || ROLE_COLORS[0]);
    const perms: Record<string, boolean> = {};
    PERMISSION_KEYS.forEach((k) => {
      perms[k] = !!role.permissions?.[k];
    });
    setRolePermissions(perms);
    setShowRoleForm(true);
  }

  async function handleSaveRole(e: React.FormEvent) {
    e.preventDefault();
    if (!roleName.trim()) {
      Swal.fire('Error', 'El rol necesita un nombre', 'error');
      return;
    }
    setSavingRole(true);
    try {
      const payload = {
        name: roleName.trim(),
        slug: editingRole ? editingRole.slug : slugify(roleName),
        description: roleDescription.trim(),
        color: roleColor,
        permissions: rolePermissions,
      };
      if (editingRole) {
        await api.updateRole(editingRole.id, payload);
        Swal.fire('Éxito', 'Rol actualizado', 'success');
      } else {
        await api.createRole(payload);
        Swal.fire('Éxito', 'Rol creado', 'success');
      }
      setShowRoleForm(false);
      setEditingRole(null);
      loadRoles();
    } catch (err) {
      Swal.fire(
        'Error',
        'No se pudo guardar el rol. Si el backend todavía está desplegando los endpoints, inténtalo de nuevo en unos minutos.',
        'error',
      );
    } finally {
      setSavingRole(false);
    }
  }

  async function handleDeleteRole(role: Role) {
    const result = await Swal.fire({
      title: '¿Eliminar rol?',
      text: `Se eliminará "${role.name}". Esta acción no se puede deshacer.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    });
    if (!result.isConfirmed) return;
    try {
      await api.deleteRole(role.id);
      Swal.fire('Eliminado', 'Rol removido', 'success');
      loadRoles();
    } catch (err) {
      Swal.fire('Error', 'No se pudo eliminar el rol', 'error');
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(inviteEmail.trim())) {
      Swal.fire('Error', 'Escribe un email válido', 'error');
      return;
    }
    if (!inviteRoleId) {
      Swal.fire('Error', 'Elige el rol a asignar', 'error');
      return;
    }
    setInviting(true);
    try {
      await api.inviteUser({ email: inviteEmail.trim(), role_id: Number(inviteRoleId) });
      const roleName =
        roles.find((r) => r.id === Number(inviteRoleId))?.name || 'Rol';
      setSessionInvites((current) => [
        {
          email: inviteEmail.trim(),
          role_id: Number(inviteRoleId),
          role_name: roleName,
          created_at: new Date().toISOString(),
          status: 'pending',
        },
        ...current,
      ]);
      Swal.fire(
        'Invitación enviada',
        `Se envió la invitación a ${inviteEmail.trim()} para unirse como ${roleName}.`,
        'success',
      );
      setInviteEmail('');
    } catch (err) {
      Swal.fire(
        'Error',
        'No se pudo enviar la invitación. Si el backend todavía está desplegando los endpoints, inténtalo de nuevo en unos minutos.',
        'error',
      );
    } finally {
      setInviting(false);
    }
  }

  async function handleChangeUserRole(userId: number, roleId: number) {
    try {
      await api.updateUserRole(userId, roleId);
      Swal.fire('Éxito', 'Rol actualizado', 'success');
      loadUsers();
    } catch (err) {
      Swal.fire('Error', 'No se pudo cambiar el rol', 'error');
    }
  }

  async function handleRemoveUser(target: ChurchUser) {
    const result = await Swal.fire({
      title: '¿Remover usuario?',
      text: `${target.full_name || target.email} dejará de pertenecer a la iglesia.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Remover',
      cancelButtonText: 'Cancelar',
    });
    if (!result.isConfirmed) return;
    try {
      await api.removeUserFromChurch(target.id);
      Swal.fire('Removido', 'Usuario removido de la iglesia', 'success');
      loadUsers();
    } catch (err) {
      Swal.fire('Error', 'No se pudo remover el usuario', 'error');
    }
  }

  if (loading) return <div className="loading">Cargando...</div>;
  if (!canAccess) return null;

  const editingIsBase = editingRole ? isBaseRole(editingRole) : false;

  return (
    <div className="dashboard-container">
      <Header />
      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1>Gestión de Roles</h1>
          {tab === 'roles' && (
            <button className="btn-primary" onClick={openCreateRole}>
              + Crear Rol
            </button>
          )}
        </div>

        {!backendReady && (
          <div className="notice-banner">
            Los endpoints de roles todavía no están disponibles en el backend
            (despliegue en curso). Las pantallas están listas; si alguna acción
            falla, inténtalo de nuevo en unos minutos.
          </div>
        )}

        <div className="tabs" role="tablist" aria-label="Gestión de roles">
          <button
            role="tab"
            aria-selected={tab === 'roles'}
            className={`tab ${tab === 'roles' ? 'tab-active' : ''}`}
            onClick={() => setTab('roles')}
          >
            Roles
          </button>
          <button
            role="tab"
            aria-selected={tab === 'invitar'}
            className={`tab ${tab === 'invitar' ? 'tab-active' : ''}`}
            onClick={() => setTab('invitar')}
          >
            Invitar
          </button>
          <button
            role="tab"
            aria-selected={tab === 'usuarios'}
            className={`tab ${tab === 'usuarios' ? 'tab-active' : ''}`}
            onClick={() => setTab('usuarios')}
          >
            Usuarios
          </button>
        </div>

        {tab === 'roles' && (
          <section>
            {roles.length === 0 ? (
              <div className="empty-state">
                <p>
                  {backendReady
                    ? 'Todavía no hay roles. Crea el primero con el botón "+ Crear Rol".'
                    : 'No se pudieron cargar los roles porque el backend todavía no expone los endpoints.'}
                </p>
              </div>
            ) : (
              <div className="roles-grid">
                {roles.map((role) => {
                  const base = isBaseRole(role);
                  const granted = PERMISSION_KEYS.filter(
                    (k) => role.permissions?.[k],
                  );
                  return (
                    <article
                      key={role.id}
                      className="role-card"
                      style={{ borderTopColor: role.color || '#667eea' }}
                    >
                      <div className="role-card-header">
                        <span
                          className="role-color-dot"
                          style={{ background: role.color || '#667eea' }}
                          aria-hidden="true"
                        />
                        <h3>{role.name}</h3>
                        {base && <span className="badge-base">Base</span>}
                      </div>
                      {role.description && (
                        <p className="role-description">{role.description}</p>
                      )}
                      <p className="role-slug">/{role.slug}</p>
                      <div className="role-permissions">
                        {granted.length === 0 ? (
                          <span className="perm-chip perm-off">
                            Sin permisos (solo lectura)
                          </span>
                        ) : (
                          granted.map((k) => (
                            <span key={k} className="perm-chip">
                              {PERMISSION_LABELS[k]}
                            </span>
                          ))
                        )}
                      </div>
                      <div className="actions">
                        <button
                          className="btn-edit"
                          onClick={() => openEditRole(role)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn-delete"
                          disabled={base}
                          title={
                            base
                              ? 'Los roles base (pastor, congregante, visitante) no se pueden eliminar'
                              : 'Eliminar rol'
                          }
                          onClick={() => handleDeleteRole(role)}
                        >
                          Eliminar
                        </button>
                      </div>
                      {base && (
                        <p className="role-note">
                          Rol base: no se puede eliminar y sus permisos están
                          fijados por el sistema.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {tab === 'invitar' && (
          <section>
            <form onSubmit={handleInvite} className="form-card">
              <h2>Invitar usuario por email</h2>
              <label htmlFor="invite-email">Email</label>
              <input
                id="invite-email"
                type="email"
                placeholder="juan@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
              <label htmlFor="invite-role">Rol a asignar</label>
              <select
                id="invite-role"
                value={inviteRoleId}
                onChange={(e) =>
                  setInviteRoleId(e.target.value ? Number(e.target.value) : '')
                }
                required
              >
                <option value="">Elige un rol…</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                    {BASE_ROLE_SLUGS.includes(r.slug) ? ' (base)' : ''}
                  </option>
                ))}
              </select>
              <p className="form-hint">
                El invitado recibe un email con un enlace: al abrirlo crea su
                cuenta y queda asignado a ese rol.
              </p>
              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={inviting}>
                  {inviting ? 'Enviando…' : 'Enviar Invitación'}
                </button>
              </div>
            </form>

            <h2>Invitaciones enviadas en esta sesión ({sessionInvites.length})</h2>
            <p className="form-hint">
              El listado completo de invitaciones depende de un endpoint que
              todavía no existe en el contrato (GET /invitations). Aquí se
              muestran solo las que enviaste en esta sesión.
            </p>
            {sessionInvites.length === 0 ? (
              <div className="empty-state">
                <p>Todavía no enviaste invitaciones en esta sesión.</p>
              </div>
            ) : (
              <div className="leads-table-wrapper">
                <table className="leads-table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessionInvites.map((inv) => (
                      <tr key={`${inv.email}-${inv.created_at}`}>
                        <td>{inv.email}</td>
                        <td>{inv.role_name}</td>
                        <td>
                          {new Date(inv.created_at).toLocaleDateString('es-MX')}
                        </td>
                        <td>Pendiente</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === 'usuarios' && (
          <section>
            {usersLoading ? (
              <div className="loading">Cargando usuarios…</div>
            ) : usersError ? (
              <div className="empty-state">
                <p>
                  No se pudieron cargar los usuarios de la iglesia porque el
                  backend todavía no expone el endpoint.
                </p>
              </div>
            ) : users.length === 0 ? (
              <div className="empty-state">
                <p>Todavía no hay usuarios en esta iglesia.</p>
              </div>
            ) : (
              <div className="leads-table-wrapper">
                <table className="leads-table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Nombre</th>
                      <th>Rol Actual</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => {
                      const currentRoleId = roleIdOf(u, roles);
                      return (
                        <tr key={u.id}>
                          <td>{u.email}</td>
                          <td>{u.full_name || '—'}</td>
                          <td>{roleDisplayName(u, roles)}</td>
                          <td>
                            <select
                              className="filter-select"
                              aria-label={`Cambiar rol de ${u.email}`}
                              value={currentRoleId ?? ''}
                              onChange={(e) => {
                                const next = Number(e.target.value);
                                if (next && next !== currentRoleId) {
                                  handleChangeUserRole(u.id, next);
                                }
                              }}
                            >
                              <option value="">Cambiar rol…</option>
                              {roles.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.name}
                                </option>
                              ))}
                            </select>{' '}
                            <button
                              className="btn-delete"
                              onClick={() => handleRemoveUser(u)}
                            >
                              Remover
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
      <Footer />

      {showRoleForm && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={editingRole ? 'Editar rol' : 'Crear rol'}
          onClick={() => setShowRoleForm(false)}
        >
          <div
            className="modal-card form-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{editingRole ? `Editar: ${editingRole.name}` : 'Crear Rol'}</h2>
            <form onSubmit={handleSaveRole}>
              <label htmlFor="role-name">Nombre</label>
              <input
                id="role-name"
                type="text"
                placeholder="Grupo de Alabanza"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                required
              />
              <label htmlFor="role-description">Descripción</label>
              <textarea
                id="role-description"
                placeholder="Músicos y adoradores"
                value={roleDescription}
                onChange={(e) => setRoleDescription(e.target.value)}
                rows={3}
              />
              <label>Color</label>
              <div className="color-picker">
                {ROLE_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-swatch ${roleColor === c ? 'color-swatch-active' : ''}`}
                    style={{ background: c }}
                    aria-label={`Color ${c}`}
                    aria-pressed={roleColor === c}
                    onClick={() => setRoleColor(c)}
                  />
                ))}
                <input
                  type="color"
                  value={roleColor}
                  onChange={(e) => setRoleColor(e.target.value)}
                  aria-label="Color personalizado"
                />
              </div>
              <fieldset className="permissions-fieldset">
                <legend>Permisos</legend>
                {editingIsBase && (
                  <p className="form-hint">
                    Los permisos de los roles base están fijados por el sistema
                    y no se pueden cambiar.
                  </p>
                )}
                {PERMISSION_KEYS.map((k) => (
                  <label key={k} className="perm-check">
                    <input
                      type="checkbox"
                      checked={!!rolePermissions[k]}
                      disabled={editingIsBase}
                      onChange={(e) =>
                        setRolePermissions((current) => ({
                          ...current,
                          [k]: e.target.checked,
                        }))
                      }
                    />
                    {PERMISSION_LABELS[k]}
                  </label>
                ))}
              </fieldset>
              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={savingRole}>
                  {savingRole
                    ? 'Guardando…'
                    : editingRole
                      ? 'Actualizar'
                      : 'Crear Rol'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowRoleForm(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
