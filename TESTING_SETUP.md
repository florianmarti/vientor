# Setup para Testing - Login Funcional

**Objetivo:** Crear usuario admin + iglesia de prueba + invitación para testing en producción

---

## Paso 1: Crear Iglesia de Prueba

Ejecutar en Neon Console (SQL Editor):

```sql
INSERT INTO churches (name, city, description, image_url, created_at)
VALUES (
  'Iglesia del Buen Pastor',
  'Buenos Aires',
  'Iglesia pionera en la Red de Iglesias Cristianas - Demostrando el poder del testimonio viral',
  'https://via.placeholder.com/400x300?text=Iglesia+del+Buen+Pastor',
  CURRENT_TIMESTAMP
);

-- Verificar que se creó (anota el ID, debería ser 1 o mayor)
SELECT id, name FROM churches ORDER BY id DESC LIMIT 1;
```

**Anota el `church_id` que sale.**

---

## Paso 2: Crear Usuario Admin

```sql
-- Reemplaza {CHURCH_ID} con el ID de arriba
INSERT INTO users (email, password_hash, full_name, church_id, role, status, created_at)
VALUES (
  'admin@vientorecio.com',
  'admin123456',
  'Admin Sistema',
  {CHURCH_ID},
  'admin',
  'active',
  CURRENT_TIMESTAMP
);

-- Verificar
SELECT id, email, role FROM users WHERE email = 'admin@vientorecio.com';
```

---

## Paso 3: Crear Invitación para Testing

Usar curl en terminal (o Postman):

```bash
curl -X POST https://vientorecio.netlify.app/.netlify/functions/invitations-create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {ADMIN_TOKEN}" \
  -d '{
    "email_invited": "congregante@test.com",
    "invited_role": "congregante",
    "max_uses": 5,
    "days_until_expiry": 7
  }'
```

**Problema:** No tenemos el token del admin aún.

**Solución alternativa:** Crear invitación directamente en SQL:

```sql
INSERT INTO invitations (code, church_id, created_by, email_invited, invited_role, status, expires_at, max_uses)
VALUES (
  'vr_test_congregante_001',
  {CHURCH_ID},
  {ADMIN_ID},
  'congregante@test.com',
  'congregante',
  'pending',
  CURRENT_TIMESTAMP + INTERVAL '7 days',
  5
);

-- Verificar
SELECT code, email_invited, status FROM invitations WHERE code = 'vr_test_congregante_001';
```

---

## Paso 4: Testing de Login en Producción

### A. Login con Admin

```bash
curl -X POST https://vientorecio.netlify.app/.netlify/functions/auth-login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@vientorecio.com",
    "password": "admin123456"
  }'
```

**Respuesta esperada (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "email": "admin@vientorecio.com",
    "full_name": "Admin Sistema",
    "church_id": 1,
    "role": "admin"
  }
}
```

**Anota el `token`.**

---

### B. Verificar Admin con /auth/me

```bash
curl -X GET https://vientorecio.netlify.app/.netlify/functions/auth-me \
  -H "Authorization: Bearer {TOKEN_DEL_PASO_A}"
```

**Respuesta esperada (200):**
```json
{
  "success": true,
  "user": {
    "id": 1,
    "email": "admin@vientorecio.com",
    "role": "admin",
    "church": { "id": 1, "name": "Iglesia del Buen Pastor", ... }
  }
}
```

---

### C. Crear Invitación para Pastor de Testing

```bash
curl -X POST https://vientorecio.netlify.app/.netlify/functions/invitations-create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {TOKEN_DEL_PASO_A}" \
  -d '{
    "email_invited": "pastor@test.com",
    "invited_role": "pastor",
    "max_uses": 1,
    "days_until_expiry": 30
  }'
```

**Respuesta esperada (201):**
```json
{
  "success": true,
  "invitation": {
    "code": "vr_abc123...",
    "invite_url": "https://vientorecio.netlify.app/invitar/vr_abc123..."
  }
}
```

**Anota el código.**

---

## Paso 5: Testing Frontend - Registro

1. Ve a `https://vientorecio.netlify.app/invitar/{CODE_DEL_PASO_C}`
2. Deberías ver el formulario de registro
3. Ingresa:
   - Email: `pastor@test.com`
   - Contraseña: `pastor1234` (mínimo 8 caracteres)
   - Nombre: `Pastor Test`
4. Click "Registrarse"
5. Deberías ir a home con sesión activa

---

## Paso 6: Testing Frontend - Login

1. Click "Cerrar sesión"
2. Aparece "Iniciar sesión" en header
3. Ve a `/login`
4. Ingresa:
   - Email: `admin@vientorecio.com`
   - Contraseña: `admin123456`
5. Click "Entrar"
6. Deberías ir a home con "Admin Sistema" en header

---

## 🎯 Credenciales de Testing

**Admin:**
- Email: `admin@vientorecio.com`
- Password: `admin123456`
- Role: `admin`

**Congregante (con invitación):**
- Código: `vr_test_congregante_001`
- Email: `congregante@test.com`
- Role: `congregante`

**Pastor (con invitación):**
- Se crea en Paso 5C
- Email: `pastor@test.com`
- Role: `pastor`

---

## ✅ Checklist

- [ ] Iglesia creada en Neon
- [ ] Admin creado en Neon
- [ ] Invitación congregante en Neon
- [ ] Login de admin funciona (Paso 4A)
- [ ] /auth/me funciona (Paso 4B)
- [ ] Invitación pastor creada (Paso 4C)
- [ ] Registro por invitación funciona (Paso 5)
- [ ] Login de pastor funciona (Paso 6)

---

**Cuando todo esté ✅, avisa a Musse para que pruebe ChurchesPage.**
