# 🚀 SETUP BACKEND - Red de Iglesias Cristianas

**Tiempo estimado: 15 minutos**

## PASO 1: Preparar Base de Datos en Neon (5 min)

Ya tienes Neon. Ahora haremos el setup de tablas:

### 1.1 Ir a Neon Console
- https://console.neon.tech
- Accede con tu cuenta
- Selecciona tu proyecto

### 1.2 Ejecutar Schema SQL

1. Click en **SQL Editor** (lado izquierdo)
2. Abre una nueva query
3. **Copia TODO el contenido de** `/api/schema.sql`
4. **Pégalo** en el SQL Editor
5. Click en **Execute** (botón azul)
6. ✅ Verás el mensaje: "Query executed successfully"

### 1.3 Obtener CONNECTION STRING

1. En Neon, ve a **Connection string**
2. Selecciona **Node.js**
3. Copia la URL (empieza con `postgresql://`)
4. Guárdala, la necesitarás en el próximo paso

---

## PASO 2: Configurar Variables de Entorno

### 2.1 En tu máquina (desarrollo local)

1. En la carpeta `/api` crea un archivo `.env`:

```bash
cd api
touch .env
```

2. Abre `.env` y pega:

```
DATABASE_URL=postgresql://user:password@ep-your-endpoint.us-east-1.neon.tech/dbname
ADMIN_KEY=mi-clave-secreta-123456
```

Reemplaza:
- `DATABASE_URL` con lo que copiaste de Neon
- `ADMIN_KEY` con una clave inventada (ej: `viento-recio-2026-secreta`)

### 2.2 En Netlify (producción)

1. Ve a tu sitio en Netlify: https://app.netlify.com
2. Sitio → **Settings** → **Build & Deploy** → **Environment**
3. Click en **Edit variables**
4. Agrega dos nuevas variables:
   - Clave: `DATABASE_URL` → Valor: tu connection string
   - Clave: `ADMIN_KEY` → Valor: tu clave secreta
5. Click **Save**

---

## PASO 3: Instalar Dependencias

```bash
cd api
npm install pg
```

(La carpeta `/api` ya tiene `package.json`)

---

## PASO 4: Verificar que Todo Funciona

### 4.1 Hacer un test a la API

Abre tu terminal y prueba el endpoint de lectura (no requiere autorización):

```bash
curl https://tu-sitio.netlify.app/.netlify/functions/churches
```

Deberías ver:
```json
{
  "success": true,
  "total": 0,
  "data": []
}
```

(Está vacío porque no hemos agregado iglesias aún)

### 4.2 Agregar Primera Iglesia

```bash
curl -X POST https://tu-sitio.netlify.app/.netlify/functions/add-church \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer mi-clave-secreta-123456" \
  -d '{
    "name": "Viento Recio",
    "city": "Bogota",
    "country": "Colombia",
    "pastor_name": "Tu Nombre",
    "phone": "+57 300 1234567"
  }'
```

Deberías ver:
```json
{
  "success": true,
  "message": "Iglesia registrada",
  "data": {
    "id": 1,
    "name": "Viento Recio",
    "slug": "viento-recio",
    "created_at": "2026-12-02T..."
  }
}
```

✅ **¡Backend funcionando!**

---

## PASO 5: Commit a Git

```bash
cd /home/florian/Escritorio/Test/viento_recio
git add api/ netlify.toml BACKEND_SETUP.md
git commit -m "feat: backend serverless con Neon + API endpoints"
git push origin main
```

Netlify despliega automáticamente.

---

## 📡 ENDPOINTS DISPONIBLES

### Lectura (GET) - Públicos
- `GET /.netlify/functions/churches` - Listar iglesias
- `GET /.netlify/functions/content` - Feed global

### Escritura (POST) - Requieren `Authorization: Bearer ADMIN_KEY`
- `POST /.netlify/functions/add-church` - Registrar iglesia
- `POST /.netlify/functions/add-content` - Agregar testimonio/prédica
- `POST /.netlify/functions/like-content` - Dar like
- `POST /.netlify/functions/add-comment` - Comentar
- `POST /.netlify/functions/add-lead` - Capturar lead (SIN autorización)

Ver ejemplos detallados en `/api/README.md`

---

## 🐛 Solución de Problemas

### Error: "Unauthorized" en POST
- Revisa que `ADMIN_KEY` sea igual en `.env` y en Netlify
- Revisa el header: `Authorization: Bearer tu-clave-aqui`

### Error: "Database connection failed"
- Revisa `DATABASE_URL` en Netlify environment
- Verifica que el connection string de Neon es correcto
- En Neon: Settings → Check if database is active

### Endpoints retornan error 404
- Asegúrate de que `/api/functions` está en `netlify.toml`
- Espera 5 minutos después de push (Netlify redeploy)

---

## ✅ Siguiente Paso

**Crear UI en React para consumir la API**

Crearemos:
1. Componente para mostrar feed
2. Formulario para agregar iglesias
3. Formulario para leads
4. Sistema de likes/comentarios

¿Listo para la interfaz?
