# Red de Iglesias Cristianas - Guía de Autenticación

**Versión:** 1.0  
**Preparado para:** Netlify Functions → Cloudflare Workers  
**Actualizado:** 2 de Diciembre 2026

---

## 📋 Tabla de Contenidos

1. [Flujo de Autenticación](#flujo-de-autenticación)
2. [Endpoints](#endpoints)
3. [Sistema de Invitaciones](#sistema-de-invitaciones)
4. [Control de Acceso](#control-de-acceso)
5. [Integración Frontend](#integración-frontend)
6. [Migración a Cloudflare](#migración-a-cloudflare)
7. [Troubleshooting](#troubleshooting)

---

## Flujo de Autenticación

### 1️⃣ Registro (Con Invitación)

**Requisito:** Código de invitación válido (vr_xxxxxxxxxxxx)

```
POST /auth/register
{
  "email": "congregante@iglesia.com",
  "password": "minimo8caracteres",
  "full_name": "Juan Perez",
  "invitation_code": "vr_abc123..."
}
```

**Respuesta (201 Created):**
```json
{
  "success": true,
  "message": "Bienvenido a la Red de Iglesias Cristianas",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 42,
    "email": "congregante@iglesia.com",
    "full_name": "Juan Perez",
    "church_id": 1,
    "role": "congregante"
  }
}
```

**Qué ocurre:**
- Validar invitación (no expirada, no usada, estado=pending)
- Crear usuario con rol especificado
- Marcar invitación como aceptada
- Crear sesión automática
- Loguear evento en audit_logs

---

### 2️⃣ Login

```
POST /auth/login
{
  "email": "usuario@iglesia.com",
  "password": "micontraseña"
}
```

**Respuesta (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 42,
    "email": "usuario@iglesia.com",
    "full_name": "Juan Perez",
    "church_id": 1,
    "role": "congregante"
  }
}
```

---

### 3️⃣ Verificar Sesión Actual

```
GET /auth/me
Authorization: Bearer {token}
```

**Respuesta (200):**
```json
{
  "success": true,
  "user": {
    "id": 42,
    "email": "usuario@iglesia.com",
    "full_name": "Juan Perez",
    "role": "congregante",
    "status": "active",
    "church": {
      "id": 1,
      "name": "Iglesia del Buen Pastor",
      "city": "Buenos Aires"
    },
    "last_login_at": "2026-12-02T14:30:00Z",
    "created_at": "2026-11-28T10:15:00Z"
  }
}
```

---

### 4️⃣ Logout

```
POST /auth/logout
Authorization: Bearer {token}
```

**Respuesta (200):**
```json
{
  "success": true,
  "message": "Sesión cerrada exitosamente"
}
```

---

## Endpoints

### Autenticación

| Método | Endpoint | Autenticación | Descripción |
|--------|----------|---------------|------------|
| POST | `/auth/register` | Invitación | Crear usuario con código |
| POST | `/auth/login` | Email/Password | Obtener token |
| GET | `/auth/me` | Bearer Token | Info del usuario actual |
| POST | `/auth/logout` | Bearer Token | Revocar sesión |

### Invitaciones

| Método | Endpoint | Autenticación | Rol Requerido |
|--------|----------|---------------|--------------|
| GET | `/invitations/validate?code=xxx` | (Ninguna) | N/A |
| POST | `/invitations/create` | Bearer Token | pastor, admin |

---

## Sistema de Invitaciones

### Crear Invitación (Pastor/Admin)

```
POST /invitations/create
Authorization: Bearer {token}
{
  "email_invited": "nuevo@iglesia.com",
  "invited_role": "congregante",
  "max_uses": 1,
  "days_until_expiry": 30
}
```

**Respuesta (201):**
```json
{
  "success": true,
  "invitation": {
    "id": 100,
    "code": "vr_7f8a9b2c1d3e4f5g6h7i8j",
    "email_invited": "nuevo@iglesia.com",
    "invited_role": "congregante",
    "expires_at": "2027-01-01T14:30:00Z",
    "invite_url": "https://vientorecio.netlify.app/invitar/vr_7f8a9b2c1d3e4f5g6h7i8j",
    "share_link": "Invitación para congregante: https://vientorecio.netlify.app/invitar/vr_7f8a9b2c1d3e4f5g6h7i8j"
  }
}
```

### Validar Invitación (Frontend)

```
GET /invitations/validate?code=vr_abc123
```

**Respuesta (200 - Válida):**
```json
{
  "success": true,
  "valid": true,
  "invitation": {
    "role": "congregante",
    "email_invited": "nuevo@iglesia.com"
  }
}
```

**Respuesta (200 - Inválida):**
```json
{
  "success": true,
  "valid": false,
  "reason": "La invitación ha expirado"
}
```

---

## Control de Acceso

### Roles y Permisos

```
Admin:
  - CRUD users (cualquier iglesia)
  - CRUD churches
  - CRUD content
  - CRUD invitations
  - Ver audit logs

Pastor:
  - CRUD content (su iglesia)
  - READ church (su iglesia)
  - UPDATE church (su iglesia)
  - CREATE invitations (su iglesia)
  - READ users (su iglesia)

Congregante:
  - CREATE content
  - READ content
  - READ church
```

### Verificación en Backend

```javascript
// En tu función
const authResult = await requireAuth(['pastor', 'admin'])(event);

if (authResult.statusCode) {
  return { ...authResult, headers };
}

const { user } = authResult;
// user.user_id, user.role, user.church_id, user.email están disponibles
```

---

## Integración Frontend

### 1. Almacenar Token

```typescript
// src/hooks/useAuth.ts
localStorage.setItem('auth_token', response.token);
localStorage.setItem('user', JSON.stringify(response.user));
```

### 2. Enviar en Requests

```typescript
const response = await fetch('/.netlify/functions/api-endpoint', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
  },
  body: JSON.stringify({ /* datos */ })
});
```

### 3. Ruta de Invitación

```
/invitar/:code
  → GET /invitations/validate?code={code}
  → Si válida → Mostrar formulario de registro
  → Si inválida → Mostrar error + enlace a login
```

### 4. Guard para Rutas Protegidas

```typescript
// src/components/ProtectedRoute.tsx
export function ProtectedRoute({ children, requiredRoles = [] }) {
  const { user, loading } = useAuth();

  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" />;
  if (requiredRoles.length && !requiredRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }

  return children;
}
```

---

## Migración a Cloudflare

### Cambios Necesarios (Fase 2)

#### 1. **De Netlify Functions a Cloudflare Workers**

```javascript
// Antes (Netlify)
exports.handler = async (event, context) => {
  const body = JSON.parse(event.body);
  // ...
};

// Después (Cloudflare)
export default {
  async fetch(request, env, ctx) {
    const body = await request.json();
    // ...
    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
```

#### 2. **Variables de Entorno**

```toml
# wrangler.toml (Cloudflare)
[env.production]
vars = { DATABASE_URL = "..." }

# Acceso
const dbUrl = env.DATABASE_URL;
```

#### 3. **PostgreSQL**

- **Netlify:** pg client (Node.js)
- **Cloudflare:** Pooling (Neon HTTP API o Cloudflare D1)

```javascript
// Cloudflare con HTTP API (recomendado para serverless)
const response = await fetch(`${env.DATABASE_URL}/query`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${env.DATABASE_TOKEN}` },
  body: JSON.stringify({ query, params })
});
```

#### 4. **Sessions y KV Storage**

```javascript
// Almacenar sesiones en Cloudflare KV (más rápido que DB)
const sessionKey = `session:${tokenHash}`;
await env.SESSIONS_KV.put(sessionKey, JSON.stringify(session), {
  expirationTtl: 86400 // 24 horas
});

// Verificar
const session = JSON.parse(await env.SESSIONS_KV.get(sessionKey));
```

---

## Troubleshooting

### "Invalid or expired token"

```
✓ Verificar que el token fue copiado completo
✓ Verificar que el header es: Authorization: Bearer {token}
✓ Verificar que la sesión no expiró (24h default)
✓ Verificar que no fue revocado (logout)
```

### "Missing or invalid authorization header"

```
✓ Incluir el header: Authorization: Bearer {token}
✓ No incluir "Bearer" dos veces
✓ No incluir comillas alrededor del token
```

### "Insufficient permissions"

```
✓ Verificar el rol del usuario: GET /auth/me
✓ Verificar que el rol tiene permisos en role_permissions
✓ Verificar que la iglesia es la correcta
```

### "Invalid or expired invitation"

```
✓ Verificar que el código no tiene typos
✓ Verificar que no pasaron más de 30 días (default)
✓ Verificar que no fue usado ya (max_uses)
✓ Verificar que no fue revocado
```

---

## 🔐 Seguridad

### ✅ Implementado

- Hashing de passwords (TODO: bcrypt en prod)
- Token hashing en base de datos
- IP address tracking
- User agent tracking
- Audit logging completo
- Session revocation (logout)
- Expiración automática

### 📋 TODO para Producción

- [ ] Usar bcrypt para password hashing (npm install bcrypt)
- [ ] Usar JWT con RS256 (private/public keys)
- [ ] Rate limiting en login (3 intentos/5min)
- [ ] 2FA con TOTP
- [ ] Email verification
- [ ] Password reset flow
- [ ] Session refresh tokens

---

## 📞 Contacto

**Problemas?**
1. Revisar los logs: Dashboard de Netlify → Functions
2. Verificar `api/schema-auth.sql` → Tablas correctas
3. Verificar variables de entorno: DATABASE_URL, ADMIN_KEY
4. Revisar audit_logs: `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 20;`

---

**Hecho con ❤️ para la Red de Iglesias Cristianas**
