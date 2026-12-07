/**
 * Servicio centralizado de API
 * API_BASE apunta a Render (backend), no Netlify
 */

const API_BASE = 'https://viento-recio-api.onrender.com';

/** Token guardado por AuthContext tras el login (clave 'auth_token'). */
function getAuthToken(): string | null {
  try {
    return localStorage.getItem('auth_token');
  } catch {
    return null;
  }
}

/** Header Authorization para los endpoints de roles/usuarios (Phase 6D). */
function authHeaders(): Record<string, string> {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  async login(data: { email: string; password: string }) {
    const res = await fetch(`${API_BASE}/auth-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData?.error || `HTTP ${res.status}`);
    }
    return res.json();
  },

  async register(data: {
    email: string;
    password: string;
    full_name: string;
    invitation_code: string;
  }) {
    const res = await fetch(`${API_BASE}/auth-register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData?.error || `HTTP ${res.status}`);
    }
    return res.json();
  },

  async getMe(token: string) {
    const res = await fetch(`${API_BASE}/auth-me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  async logout(token: string) {
    const res = await fetch(`${API_BASE}/auth-logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  async validateInvitation(code: string) {
    const res = await fetch(
      `${API_BASE}/invitations-validate?code=${encodeURIComponent(code)}`,
    );
    return res.json();
  },

  async getChurches(params?: { city?: string; limit?: number; offset?: number }) {
    const searchParams = new URLSearchParams();
    if (params?.city) searchParams.append('city', params.city);
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.offset) searchParams.append('offset', params.offset.toString());

    const url = `${API_BASE}/churches${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    const res = await fetch(url);
    return res.json();
  },

  async getContent(params?: {
    type?: string;
    church_id?: number;
    city?: string;
    limit?: number;
    offset?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.type) searchParams.append('type', params.type);
    if (params?.church_id) searchParams.append('church_id', params.church_id.toString());
    if (params?.city) searchParams.append('city', params.city);
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.offset) searchParams.append('offset', params.offset.toString());

    const url = `${API_BASE}/content${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    const res = await fetch(url);
    return res.json();
  },

  async addLead(data: {
    email: string;
    full_name?: string;
    phone?: string;
    interest_type?: string;
    message?: string;
    nearest_church_id?: number;
  }) {
    const res = await fetch(`${API_BASE}/add-lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async likeContent(contentId: number) {
    const res = await fetch(`${API_BASE}/like-content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content_id: contentId }),
    });
    return res.json();
  },

  async addComment(data: {
    content_id: number;
    author_name: string;
    author_email?: string;
    text: string;
  }) {
    const res = await fetch(`${API_BASE}/add-comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async createTestimonio(data: {
    title: string;
    description: string;
    type: string;
    church_id: number;
    youtube_url?: string;
    author_name?: string;
    thumbnail_url?: string;
  }) {
    const res = await fetch(`${API_BASE}/testimonios/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Error creando testimonio');
    return res.json();
  },

  async updateTestimonio(id: number, data: {
    title: string;
    description: string;
    type: string;
    youtube_url?: string;
    author_name?: string;
    thumbnail_url?: string;
  }) {
    const res = await fetch(`${API_BASE}/testimonios/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Error actualizando testimonio');
    return res.json();
  },

  async deleteTestimonio(id: number) {
    const res = await fetch(`${API_BASE}/testimonios/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Error eliminando testimonio');
    return res.json();
  },

  async getMyTestimonios(church_id?: number) {
    const params = new URLSearchParams();
    if (church_id) params.append('church_id', church_id.toString());
    const url = `${API_BASE}/testimonios/mine${params.toString() ? '?' + params.toString() : ''}`;
    const res = await fetch(url);
    return res.json();
  },

  async getTestimonioStats(id: number) {
    const res = await fetch(`${API_BASE}/testimonios/${id}/stats`);
    return res.json();
  },

  async getLeads(params?: {
    status?: string;
    church_id?: number;
    date_from?: string;
    date_to?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.church_id) searchParams.append('church_id', params.church_id.toString());
    if (params?.date_from) searchParams.append('date_from', params.date_from);
    if (params?.date_to) searchParams.append('date_to', params.date_to);

    const url = `${API_BASE}/leads${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    const res = await fetch(url);
    return res.json();
  },

  async updateLead(id: number, status: string) {
    const res = await fetch(`${API_BASE}/leads/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw new Error('Error actualizando lead');
    return res.json();
  },

  // --- Phase 6D: Roles dinámicos (todos con token, ver authHeaders) ---

  async createRole(data: {
    name: string;
    slug?: string;
    description?: string;
    color?: string;
    permissions: Record<string, boolean>;
  }) {
    const res = await fetch(`${API_BASE}/roles/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Error creando rol');
    return res.json();
  },

  async getRoles() {
    const res = await fetch(`${API_BASE}/roles`, {
      headers: { ...authHeaders() },
    });
    return res.json();
  },

  async getRole(roleId: number) {
    const res = await fetch(`${API_BASE}/roles/${roleId}`, {
      headers: { ...authHeaders() },
    });
    return res.json();
  },

  async updateRole(
    roleId: number,
    data: {
      name?: string;
      description?: string;
      color?: string;
      permissions?: Record<string, boolean>;
    },
  ) {
    const res = await fetch(`${API_BASE}/roles/${roleId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Error actualizando rol');
    return res.json();
  },

  async deleteRole(roleId: number) {
    const res = await fetch(`${API_BASE}/roles/${roleId}`, {
      method: 'DELETE',
      headers: { ...authHeaders() },
    });
    if (!res.ok) throw new Error('Error eliminando rol');
    return res.json();
  },

  async inviteUser(data: { email: string; role_id: number }) {
    const res = await fetch(`${API_BASE}/users/invite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Error enviando invitación');
    return res.json();
  },

  async verifyInvitation(token: string) {
    const res = await fetch(
      `${API_BASE}/invitations/${encodeURIComponent(token)}`,
    );
    return res.json();
  },

  async acceptInvitation(token: string, data: { full_name: string; password: string }) {
    const res = await fetch(
      `${API_BASE}/invitations/${encodeURIComponent(token)}/accept`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      },
    );
    if (!res.ok) throw new Error('Error aceptando invitación');
    return res.json();
  },

  async updateUserRole(userId: number, roleId: number) {
    const res = await fetch(`${API_BASE}/users/${userId}/role`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ role_id: roleId }),
    });
    if (!res.ok) throw new Error('Error cambiando rol');
    return res.json();
  },

  async getChurchUsers(churchId: number) {
    const res = await fetch(`${API_BASE}/churches/${churchId}/users`, {
      headers: { ...authHeaders() },
    });
    return res.json();
  },

  async removeUserFromChurch(userId: number) {
    const res = await fetch(`${API_BASE}/users/${userId}/role`, {
      method: 'DELETE',
      headers: { ...authHeaders() },
    });
    if (!res.ok) throw new Error('Error removiendo usuario');
    return res.json();
  },

  async getPermissions() {
    const res = await fetch(`${API_BASE}/permissions`, {
      headers: { ...authHeaders() },
    });
    return res.json();
  },

  async getMyPermissions() {
    const res = await fetch(`${API_BASE}/users/me/permissions`, {
      headers: { ...authHeaders() },
    });
    return res.json();
  },
};
