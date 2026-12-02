/**
 * Servicio centralizado de API
 * Consumir como: import { api } from '@/services/api'
 */

const API_BASE = 'https://viento-recio-api.onrender.com';

export const api = {
  /**
   * POST /auth-login - Iniciar sesión
   */
  async login(data: { email: string; password: string }) {
    const res = await fetch(`${API_BASE}/auth-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData?.error || `HTTP ${res.status}: ${res.statusText}`);
    }
    return res.json();
  },

  /**
   * POST /auth-register - Registrarse con código de invitación
   */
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
      throw new Error(errorData?.error || `HTTP ${res.status}: ${res.statusText}`);
    }
    return res.json();
  },

  /**
   * GET /auth-me - Obtener el usuario actual (requiere Bearer token)
   */
  async getMe(token: string) {
    const res = await fetch(`${API_BASE}/auth-me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  /**
   * POST /auth-logout - Cerrar sesión (requiere Bearer token)
   */
  async logout(token: string) {
    const res = await fetch(`${API_BASE}/auth-logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },

  /**
   * GET /invitations-validate?code=... - Validar un código de invitación
   */
  async validateInvitation(code: string) {
    const res = await fetch(
      `${API_BASE}/invitations-validate?code=${encodeURIComponent(code)}`,
    );
    return res.json();
  },

  /**
   * GET /churches - Listar todas las iglesias
   */
  async getChurches(params?: { city?: string; limit?: number; offset?: number }) {
    const searchParams = new URLSearchParams();
    if (params?.city) searchParams.append('city', params.city);
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.offset) searchParams.append('offset', params.offset.toString());

    const url = `${API_BASE}/churches${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    const res = await fetch(url);
    return res.json();
  },

  /**
   * GET /content - Feed global de contenido
   */
  async getContent(params?: {
    type?: string;
    church_id?: number;
    limit?: number;
    offset?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params?.type) searchParams.append('type', params.type);
    if (params?.church_id) searchParams.append('church_id', params.church_id.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.offset) searchParams.append('offset', params.offset.toString());

    const url = `${API_BASE}/content${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    const res = await fetch(url);
    return res.json();
  },

  /**
   * POST /add-lead - Capturar persona interesada
   */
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

  /**
   * POST /like-content - Dar like a contenido
   */
  async likeContent(contentId: number) {
    const res = await fetch(`${API_BASE}/like-content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content_id: contentId }),
    });
    return res.json();
  },

  /**
   * POST /add-comment - Agregar comentario
   */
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
};
