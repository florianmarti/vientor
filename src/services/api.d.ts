/**
 * Servicio centralizado de API
 * Consumir como: import { api } from '@/services/api'
 */
export declare const api: {
    /**
     * GET /churches - Listar todas las iglesias
     */
    getChurches(params?: {
        city?: string;
        limit?: number;
        offset?: number;
    }): Promise<any>;
    /**
     * GET /content - Feed global de contenido
     */
    getContent(params?: {
        type?: string;
        church_id?: number;
        limit?: number;
        offset?: number;
    }): Promise<any>;
    /**
     * POST /add-lead - Capturar persona interesada
     */
    addLead(data: {
        email: string;
        full_name?: string;
        phone?: string;
        interest_type?: string;
        message?: string;
        nearest_church_id?: number;
    }): Promise<any>;
    /**
     * POST /like-content - Dar like a contenido
     */
    likeContent(contentId: number): Promise<any>;
    /**
     * POST /add-comment - Agregar comentario
     */
    addComment(data: {
        content_id: number;
        author_name: string;
        author_email?: string;
        text: string;
    }): Promise<any>;
};
