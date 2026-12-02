/**
 * Servicio centralizado de API
 * Consumir como: import { api } from '@/services/api'
 */

const API_BASE = (import.meta as any).env?.VITE_API_BASE || '/.netlify/functions';

export const api = {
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
