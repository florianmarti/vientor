# Red de Iglesias Cristianas - Resumen de Endpoints

**Actualizado:** 2 de Diciembre 2026  
**Total Endpoints:** 13 (7 originales + 6 auth)

---

## 🔐 Endpoints de Autenticación (Nuevos)

### 1. Registro con Invitación
```
POST /.netlify/functions/auth-register
Content-Type: application/json

{
  "email": "usuario@iglesia.com",
  "password": "minimo8caracteres",
  "full_name": "Juan Perez",
  "invitation_code": "vr_abc123..."
}

✅ Respuesta 201:
{
  "success": true,
  "message": "Bienvenido a la Red de Iglesias Cristianas",
  "token": "...",
  "user": { id, email, full_name, church_id, role }
}

❌ Respuesta 400/401:
{ "success": false, "error": "..." }
```

---

### 2. Login
```
POST /.netlify/functions/auth-login
Content-Type: application/json

{
  "email": "usuario@iglesia.com",
  "password": "micontraseña"
}

✅ Respuesta 200:
{
  "success": true,
  "token": "...",
  "user": { id, email, full_name, church_id, role }
}

❌ Respuesta 401:
{ "success": false, "error": "Credenciales inválidas" }
```

---

### 3. Obtener Usuario Actual
```
GET /.netlify/functions/auth-me
Authorization: Bearer {token}

✅ Respuesta 200:
{
  "success": true,
  "user": {
    "id": 42,
    "email": "usuario@iglesia.com",
    "full_name": "Juan Perez",
    "role": "congregante",
    "status": "active",
    "last_login_at": "2026-12-02T14:30:00Z",
    "created_at": "2026-11-28T10:15:00Z",
    "church": {
      "id": 1,
      "name": "Iglesia del Buen Pastor",
      "city": "Buenos Aires",
      "description": "..."
    }
  }
}

❌ Respuesta 401:
{ "success": false, "error": "Invalid or expired token" }
```

---

### 4. Logout
```
POST /.netlify/functions/auth-logout
Authorization: Bearer {token}

✅ Respuesta 200:
{
  "success": true,
  "message": "Sesión cerrada exitosamente"
}
```

---

### 5. Validar Invitación (Sin Usuario)
```
GET /.netlify/functions/invitations-validate?code=vr_abc123

✅ Respuesta 200 (válida):
{
  "success": true,
  "valid": true,
  "invitation": {
    "role": "congregante",
    "email_invited": "nuevo@iglesia.com"
  }
}

✅ Respuesta 200 (inválida):
{
  "success": true,
  "valid": false,
  "reason": "La invitación ha expirado"
}

Razones posibles de invalided:
  - "Esta invitación ya fue utilizada o fue revocada"
  - "La invitación ha expirado"
  - "Esta invitación ya alcanzó su límite de usos"
```

---

### 6. Crear Invitación (Pastor/Admin)
```
POST /.netlify/functions/invitations-create
Authorization: Bearer {token}
Content-Type: application/json

{
  "email_invited": "nuevo@iglesia.com",
  "invited_role": "congregante",
  "max_uses": 1,
  "days_until_expiry": 30
}

✅ Respuesta 201:
{
  "success": true,
  "invitation": {
    "id": 100,
    "code": "vr_7f8a9b2c1d3e4f5g6h7i8j",
    "email_invited": "nuevo@iglesia.com",
    "invited_role": "congregante",
    "expires_at": "2027-01-01T14:30:00Z",
    "invite_url": "https://vientorecio.netlify.app/invitar/vr_7f8a9b2c1d3e4f5g6h7i8j",
    "share_link": "Invitación para congregante: https://..."
  }
}

❌ Respuesta 403:
{ "success": false, "error": "Insufficient permissions" }
```

---

## 📱 Endpoints Originales (Ya Existentes)

```
GET /.netlify/functions/content
  → Lista de contenido con paginación

POST /.netlify/functions/like-content
  → Dar like a contenido

POST /.netlify/functions/add-lead
  → Capturar leads "Quiero conocer a Jesús"

GET /.netlify/functions/churches
  → Lista de iglesias

GET /.netlify/functions/analytics
  → Estadísticas (si está implementado)

... etc (3 más originales)
```

---

## 🔗 Flujo Frontend Recomendado

### 1. Validación de Invitación
```
Usuario visita: /invitar/vr_abc123

→ GET /invitations-validate?code=vr_abc123
  ✅ Si válida → Mostrar formulario de registro pre-lleno
  ❌ Si inválida → Mostrar error + enlace a login
```

### 2. Registro
```
Usuario completa formulario:
  - Email (pre-llenado si desde invitación)
  - Contraseña
  - Nombre completo
  - Código de invitación (desde URL)

→ POST /auth-register
  ✅ Si exitoso → Guardar token + user en localStorage
                   Redirigir a /dashboard
  ❌ Si falla → Mostrar error específico
```

### 3. Login
```
Usuario ingresa credenciales:
  - Email
  - Contraseña

→ POST /auth-login
  ✅ Si exitoso → Guardar token + user en localStorage
                   Redirigir a /dashboard
  ❌ Si falla → Mostrar "Credenciales inválidas"
```

### 4. Proteger Rutas
```
Componente ProtectedRoute verifica:
  1. ¿Existe token en localStorage?
  2. GET /auth-me para validar token
  3. ¿El rol tiene permiso para esta ruta?

Si falla → Redirigir a /login
```

### 5. Logout
```
Usuario click en "Cerrar sesión"

→ POST /auth-logout
  ✅ Limpiar localStorage (token, user)
  ✅ Redirigir a /login

Nota: No es obligatorio hacer POST, pero recomendado
      para revocar la sesión en DB
```

---

## 📊 Estados HTTP

| Código | Significado | Acción |
|--------|-----------|--------|
| 200 | OK | Operación exitosa |
| 201 | Created | Recurso creado (register, invitación) |
| 400 | Bad Request | Validación fallida (email inválido, campos faltantes) |
| 401 | Unauthorized | Token inválido/expirado o credenciales incorrectas |
| 403 | Forbidden | Usuario no tiene permisos para esta acción |
| 405 | Method Not Allowed | Usaste GET en endpoint POST (o viceversa) |
| 500 | Server Error | Error en el servidor (revisar logs) |

---

## 🔑 Variables de Entorno

No necesitas configurar nada en el frontend, pero el backend necesita:

```
DATABASE_URL=postgresql://...  # Neon
ADMIN_KEY=...                  # Para operaciones admin
NODE_ENV=production            # En Netlify
```

---

## 💾 Almacenamiento en Browser

Después de login/register, guardar en `localStorage`:

```javascript
{
  auth_token: "eyJhbGciOiJIUzI1NiIs...",
  user: {
    id: 42,
    email: "usuario@iglesia.com",
    full_name: "Juan Perez",
    role: "congregante",
    church_id: 1
  }
}
```

**Recuperar:**
```javascript
const token = localStorage.getItem('auth_token');
const user = JSON.parse(localStorage.getItem('user'));

// En cada request autenticado:
headers: {
  'Authorization': `Bearer ${token}`
}
```

---

## ⚡ Testing Quick

```bash
# 1. Validar invitación
curl "http://localhost:3000/.netlify/functions/invitations-validate?code=vr_test"

# 2. Login
curl -X POST http://localhost:3000/.netlify/functions/auth-login \
  -H "Content-Type: application/json" \
  -d '{"email": "usuario@iglesia.com", "password": "pass1234"}'

# 3. Obtener usuario
curl http://localhost:3000/.netlify/functions/auth-me \
  -H "Authorization: Bearer {token}"

# 4. Crear invitación (como pastor)
curl -X POST http://localhost:3000/.netlify/functions/invitations-create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {token}" \
  -d '{"email_invited": "new@iglesia.com", "invited_role": "congregante"}'
```

---

## 📝 Notas para Musse

- **Token es ephemeral:** Válido por 24h, después user debe hacer login de nuevo
- **Invitaciones:** Válidas por 30 días por defecto (configurable)
- **Email:** Debe ser único en la base de datos
- **Password:** Mínimo 8 caracteres (validar en frontend también)
- **Rol:** determina qué puede hacer en la plataforma (ver API_AUTH_GUIDE.md)

---

**Listo para integración frontend.** 🚀
