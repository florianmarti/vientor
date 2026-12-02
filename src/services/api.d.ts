/**
 * Servicio centralizado de API
 * Consumir como: import { api } from '@/services/api'
 */
export declare const api: {
    /**
     * POST /auth-login - Iniciar sesión
     */
    login(data: {
        email: string;
        password: string;
    }): Promise<any>;
    /**
     * POST /auth-register - Registrarse con código de invitación
     */
    register(data: {
        email: string;
        password: string;
        full_name: string;
        invitation_code: string;
    }): Promise<any>;
    /**
     * GET /auth-me - Obtener el usuario actual (requiere Bearer token)
     */
    getMe(token: string): Promise<any>;
    /**
     * POST /auth-logout - Cerrar sesión (requiere Bearer token)
     */
    logout(token: string): Promise<any>;
    /**
     * GET /invitations-validate?code=... - Validar un código de invitación
     */
    validateInvitation(code: string): Promise<any>;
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
        city?: string;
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
