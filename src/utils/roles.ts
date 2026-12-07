/**
 * Tipos y etiquetas de Phase 6D (roles dinámicos).
 * El contrato lo fija Florián (7 dic 2026): 7 claves de permisos booleanas
 * y 3 roles base por iglesia (pastor, congregante, visitante).
 */

export type Permissions = Record<string, boolean>;

export interface Role {
  id: number;
  church_id: number;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  permissions: Permissions;
  created_at?: string;
  updated_at?: string;
}

/** Slugs de los roles base: no se pueden eliminar y sus permisos son fijos. */
export const BASE_ROLE_SLUGS = ['pastor', 'congregante', 'visitante'];

export function isBaseRole(role: Role): boolean {
  return BASE_ROLE_SLUGS.includes(role.slug);
}

/** Las 7 claves de permisos del contrato, en el orden en que se muestran. */
export const PERMISSION_KEYS = [
  'posts.create',
  'posts.edit.own',
  'posts.delete.own',
  'posts.moderate',
  'users.invite',
  'roles.manage',
  'analytics.view',
] as const;

/** Etiquetas en español para cada permiso. */
export const PERMISSION_LABELS: Record<string, string> = {
  'posts.create': 'Crear posts',
  'posts.edit.own': 'Editar sus posts',
  'posts.delete.own': 'Eliminar sus posts',
  'posts.moderate': 'Moderar posts',
  'users.invite': 'Invitar usuarios',
  'roles.manage': 'Gestionar roles',
  'analytics.view': 'Ver estadísticas',
};

/** Permisos por defecto de un rol nuevo: solo crear/editar/eliminar sus posts. */
export const DEFAULT_PERMISSIONS: Permissions = {
  'posts.create': true,
  'posts.edit.own': true,
  'posts.delete.own': true,
  'posts.moderate': false,
  'users.invite': false,
  'roles.manage': false,
  'analytics.view': false,
};

/** Colores sugeridos para el selector de color del rol. */
export const ROLE_COLORS = [
  '#FF6B6B',
  '#667eea',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#64748b',
];

/** Genera un slug a partir del nombre ("Grupo de Alabanza" → "grupo-de-alabanza"). */
export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
