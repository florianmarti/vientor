/**
 * Servicio centralizado de API
 * API_BASE apunta a Render (backend), no Netlify
 */
export declare const api: {
    login(data: {
        email: string;
        password: string;
    }): Promise<any>;
    register(data: {
        email: string;
        password: string;
        full_name: string;
        invitation_code: string;
    }): Promise<any>;
    getMe(token: string): Promise<any>;
    logout(token: string): Promise<any>;
    validateInvitation(code: string): Promise<any>;
    getChurches(params?: {
        city?: string;
        limit?: number;
        offset?: number;
    }): Promise<any>;
    getContent(params?: {
        type?: string;
        church_id?: number;
        city?: string;
        limit?: number;
        offset?: number;
    }): Promise<any>;
    addLead(data: {
        email: string;
        full_name?: string;
        phone?: string;
        interest_type?: string;
        message?: string;
        nearest_church_id?: number;
    }): Promise<any>;
    likeContent(contentId: number): Promise<any>;
    addComment(data: {
        content_id: number;
        author_name: string;
        author_email?: string;
        text: string;
    }): Promise<any>;
    createTestimonio(data: {
        title: string;
        description: string;
        type: string;
        church_id: number;
        youtube_url?: string;
        author_name?: string;
        thumbnail_url?: string;
    }): Promise<any>;
    updateTestimonio(id: number, data: {
        title: string;
        description: string;
        type: string;
        youtube_url?: string;
        author_name?: string;
        thumbnail_url?: string;
    }): Promise<any>;
    deleteTestimonio(id: number): Promise<any>;
    getMyTestimonios(church_id?: number): Promise<any>;
    getTestimonioStats(id: number): Promise<any>;
    getLeads(params?: {
        status?: string;
        church_id?: number;
        date_from?: string;
        date_to?: string;
    }): Promise<any>;
    updateLead(id: number, status: string): Promise<any>;
    createRole(data: {
        name: string;
        slug?: string;
        description?: string;
        color?: string;
        permissions: Record<string, boolean>;
    }): Promise<any>;
    getRoles(): Promise<any>;
    getRole(roleId: number): Promise<any>;
    updateRole(roleId: number, data: {
        name?: string;
        description?: string;
        color?: string;
        permissions?: Record<string, boolean>;
    }): Promise<any>;
    deleteRole(roleId: number): Promise<any>;
    inviteUser(data: {
        email: string;
        role_id: number;
    }): Promise<any>;
    verifyInvitation(token: string): Promise<any>;
    acceptInvitation(token: string, data: {
        full_name: string;
        password: string;
    }): Promise<any>;
    updateUserRole(userId: number, roleId: number): Promise<any>;
    getChurchUsers(churchId: number): Promise<any>;
    removeUserFromChurch(userId: number): Promise<any>;
    getPermissions(): Promise<any>;
    getMyPermissions(): Promise<any>;
};
