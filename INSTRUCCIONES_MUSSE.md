# 🎨 INSTRUCCIONES PARA MUSSE - UX/UI + Frontend

**Proyecto:** Red de Iglesias Cristianas  
**Rol:** Ingeniero UX/UI + Frontend Developer  
**Stack:** React 19 + TypeScript + Vite  
**Tiempo Estimado:** 1-2 semanas (MVP)  

---

## 📋 BRIEFING DEL PROYECTO

### Qué Es
Una **red social de testimonios cristianos** donde iglesias comparten:
- Testimonios de fe (video corto, 60-180 seg)
- Prédicas
- Oraciones
- Canciones
- Bautismos
- Eventos

### Propósito
Que estos testimonios se **viralicen y lleguen a millones**, multiplicando almas para el reino de Dios.

### Diferencia Con Otras Plataformas
- NO es un blog estático
- NO es un YouTube clone
- **SÍ es un amplificador de fe** donde cada iglesia amplifica el mensaje

---

## 🏗️ ESTRUCTURA DEL PROYECTO

```
viento_recio/
├── src/
│   ├── components/        # Componentes React
│   ├── pages/            # Páginas principales
│   ├── hooks/            # Custom hooks
│   ├── services/         # Llamadas a API
│   └── styles/           # CSS/Tailwind
├── api/                  # Backend (Claude se encarga)
├── public/               # Estáticos
└── netlify.toml         # Deploy
```

---

## 🔌 API DISPONIBLE (Backend Listo)

**Base URL en desarrollo local:** `http://localhost:3000/.netlify/functions`  
**Base URL en producción:** `https://tu-site.netlify.app/.netlify/functions`

### GET Endpoints (Públicos)

#### 1. Listar Iglesias
```bash
GET /churches?city=bogota&limit=20&offset=0
```

Respuesta:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Viento Recio",
      "slug": "viento-recio",
      "city": "Bogota",
      "pastor_name": "Juan",
      "latitude": 4.7110,
      "longitude": -74.0721,
      "youtube_channel": "https://youtube.com/@vientorecio"
    }
  ]
}
```

#### 2. Feed Global de Contenido
```bash
GET /content?type=testimony&limit=20&offset=0&church_id=1
```

Parámetros:
- `type`: 'testimony' | 'sermon' | 'prayer' | 'song' | 'baptism' | 'event'
- `church_id`: (opcional) filtrar por iglesia
- `limit`: 1-100
- `offset`: para paginación

Respuesta:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "church_id": 1,
      "church_name": "Viento Recio",
      "type": "testimony",
      "title": "De adicto a discípulo",
      "description": "Estuve 10 años en las drogas...",
      "author_name": "Carlos",
      "author_story": "Carlos fue pastor, perdió todo, ahora restaurado",
      "youtube_url": "https://youtube.com/watch?v=abc123",
      "thumbnail_url": "https://i.ytimg.com/vi/abc123/maxresdefault.jpg",
      "duration_seconds": 240,
      "likes": 245,
      "shares": 89,
      "views": 1200,
      "created_at": "2026-12-02T10:30:00Z"
    }
  ]
}
```

### POST Endpoints (Formularios)

#### 3. Agregar Lead (Capturar Personas Interesadas)
```bash
POST /add-lead
Content-Type: application/json

{
  "email": "nuevo@ejemplo.com",
  "full_name": "Laura Rodríguez",
  "phone": "+57 310 5678901",
  "interest_type": "salvation",
  "message": "Quiero conocer a Jesús",
  "nearest_church_id": 1
}
```

#### 4. Dar Like
```bash
POST /like-content
{
  "content_id": 1
}
```

#### 5. Agregar Comentario
```bash
POST /add-comment
{
  "content_id": 1,
  "author_name": "Ana",
  "author_email": "ana@ejemplo.com",
  "text": "Esta historia me inspiró"
}
```

**Documentación completa:** `/api/README.md`

---

## 🎯 COMPONENTES A CREAR

### FASE 1: MVP (Esta semana)

#### 1. **Header Global**
```typescript
<Header />
// Muestra:
// - Logo Viento Recio
// - Navegación (Feed, Iglesias, Contacto)
// - Botón "Quiero conocer a Jesús" (Lead capture)
// - Menu móvil responsive
```

#### 2. **Feed Principal** (Core)
```typescript
<Feed />
// Muestra contenido en scroll infinito
// - Tarjeta de video (thumbnail + título)
// - Autor + iglesia
// - Contador de likes/shares/comentarios
// - Botón "Leer más" para expandir
// 
// Interacciones:
// - Like (POST /like-content)
// - Comentarios (POST /add-comment)
// - Share a WhatsApp/Facebook
```

#### 3. **Card de Contenido**
```typescript
<ContentCard 
  id={1}
  type="testimony"
  title="De adicto a discípulo"
  author="Carlos"
  church="Viento Recio"
  thumbnail="..."
  likes={245}
  onLike={() => {}}
/>
```

#### 4. **Modal de Lead Capture**
```typescript
<LeadModal />
// Formulario simple:
// - Email (requerido)
// - Nombre (opcional)
// - Teléfono (opcional)
// - Mensaje (opcional)
// 
// Botón: "Entrégale tu vida a Jesús"
// Al enviar: POST /add-lead
// Éxito: Mensaje "Te contactaremos pronto"
```

#### 5. **Página de Iglesias**
```typescript
<ChurchesPage />
// Mapa o lista de iglesias
// - Filtrar por ciudad
// - Ver horarios
// - Ver contenido de esa iglesia
// - Botón "Contactar" / "Visitar"
```

#### 6. **Filtros y Búsqueda**
```typescript
<FilterBar />
// Dropdowns:
// - Tipo (Testimonio, Prédica, Canción, etc)
// - Iglesia
// - Ciudad
// - Ordenar (Nuevos, Más liked, Más shares)
```

---

## 🎨 DISEÑO VISUAL (Figma)

### Paleta de Colores (Sugerencia)
```
Primario: #6366f1 (Indigo - Fe, Espíritu)
Secundario: #10b981 (Esmeralda - Vida, Crecimiento)
Acento: #f59e0b (Ámbar - Inspiración)
Fondo: #ffffff / #f9fafb
Texto: #1f2937 / #111827
```

### Tipografía
- **Headings:** Inter Bold
- **Body:** Inter Regular
- **Mono:** JetBrains Mono (para detalles técnicos)

### Componentes Base
- Botones: Redondeado (border-radius: 8px)
- Cards: Sombra suave, border-radius: 12px
- Inputs: Border inferior only (Material style)
- Responsive: Mobile-first

---

## 📱 PÁGINAS PRINCIPALES

### 1. **Página Home / Feed**
```
┌─────────────────────────────────────┐
│ Header (Logo + Nav)                 │
├─────────────────────────────────────┤
│ Hero Section                        │
│ "Testimonio de fe que cambia vidas" │
├─────────────────────────────────────┤
│ Filtros (Tipo, Ciudad, etc)         │
├─────────────────────────────────────┤
│ ContentCard 1                       │
├─────────────────────────────────────┤
│ ContentCard 2                       │
├─────────────────────────────────────┤
│ ... Scroll infinito                 │
└─────────────────────────────────────┘
```

### 2. **Página de Iglesias**
```
┌─────────────────────────────────────┐
│ Header                              │
├─────────────────────────────────────┤
│ Mapa / Lista de Iglesias            │
│ - Filtro por ciudad                 │
│ - Búsqueda por nombre               │
├─────────────────────────────────────┤
│ ChurchCard (expandible)             │
│ - Nombre, pastor, ubicación         │
│ - Horarios de servicio              │
│ - Botón "Ver contenido"             │
└─────────────────────────────────────┘
```

### 3. **Modal Lead Capture**
```
┌─────────────────────────────────────┐
│ ¿Quieres conocer a Jesús?           │
├─────────────────────────────────────┤
│ Email: [____________]               │
│ Nombre: [____________]              │
│ Teléfono: [____________]            │
│ Mensaje: [________________]         │
├─────────────────────────────────────┤
│ [Enviar] [Cancelar]                 │
└─────────────────────────────────────┘
```

---

## 🔧 STACK TÉCNICO

**Lenguaje:** TypeScript  
**Framework:** React 19  
**Build:** Vite  
**Estilos:** Tailwind CSS (usar clases, no componentes)  
**HTTP Client:** fetch API (nativa)  
**Estado Global:** React Context (simple pero escalable)  
**Deploy:** Netlify (automático)  

---

## 📝 CONVENCIONES DE CÓDIGO

### Componentes
```typescript
// src/components/ContentCard.tsx
import { FC } from 'react';

interface ContentCardProps {
  id: number;
  title: string;
  author: string;
  likes: number;
  onLike: () => void;
}

export const ContentCard: FC<ContentCardProps> = ({
  id,
  title,
  author,
  likes,
  onLike
}) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      {/* JSX aquí */}
    </div>
  );
};
```

### Servicios (API)
```typescript
// src/services/api.ts
export const fetchContent = async (type?: string) => {
  const params = new URLSearchParams();
  if (type) params.append('type', type);
  
  const response = await fetch(
    `${API_BASE}/content?${params}`
  );
  return response.json();
};

export const addLike = async (contentId: number) => {
  const response = await fetch(`${API_BASE}/like-content`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content_id: contentId })
  });
  return response.json();
};
```

### Naming
- Componentes: `PascalCase` (ContentCard.tsx)
- Funciones/Variables: `camelCase`
- Constantes: `UPPER_SNAKE_CASE`

---

## ✅ CHECKLIST MVP (Semana 1)

- [ ] **Componente Header** (con navegación)
- [ ] **Página Feed** (GET /content, scroll infinito)
- [ ] **Card de Contenido** (video + autor + iglesia)
- [ ] **Like Button** (POST /like-content)
- [ ] **Modal Lead Capture** (POST /add-lead)
- [ ] **Página Iglesias** (GET /churches, filtro)
- [ ] **Responsive Design** (mobile-first)
- [ ] **Integración API** (todos los endpoints)
- [ ] **Error Handling** (mensajes claros)
- [ ] **Loading States** (skeletons, spinners)

---

## 🚀 CÓMO EMPEZAR

### 1. Clonar y Actualizar Dependencias
```bash
git clone <repo>
cd viento_recio
git pull origin main  # Obtener cambios de Claude
npm install
```

### 2. Crear Rama Feature
```bash
git checkout -b feature/frontend-ui
```

### 3. Iniciar Desarrollo
```bash
npm run dev
# http://localhost:5173
```

### 4. Consumir API (URL local para testing)
```typescript
const API_BASE = 'http://localhost:3000/.netlify/functions';

// En producción: 'https://tu-site.netlify.app/.netlify/functions'
```

### 5. Ir Commitiendo
```bash
git add .
git commit -m "feat: agregar componente ContentCard"
git push origin feature/frontend-ui
```

### 6. Pull Request a Main
En GitHub, crea un PR. Florian revisa y fusiona.

---

## 📞 COMUNICACIÓN (Notion)

**Tablero de Proyecto en Notion:**
- Base de datos de Tareas (asignadas a ti)
- Estados: To Do, In Progress, Review, Done
- Comentarios para preguntas

**Updates Diarios:**
- Escribe en el comentario: qué hiciste, qué va próximo
- Si tienes bloqueos, comenta inmediatamente

---

## 📚 REFERENCIAS

- **API Docs Completa:** `/api/README.md`
- **Schema BD:** `/api/schema.sql`
- **Vite Docs:** https://vitejs.dev
- **React 19:** https://react.dev
- **Tailwind:** https://tailwindcss.com
- **TypeScript:** https://www.typescriptlang.org

---

## 💡 TIPS IMPORTANTES

✅ **Cosas que SÍ hacer:**
- Componentes pequeños y reutilizables
- Tipado fuerte con TypeScript
- Validación de inputs antes de enviar
- Mensajes de error claros
- Responsive desde el inicio

❌ **Cosas que NO hacer:**
- CSS inline (usar Tailwind)
- Llamadas a API sin error handling
- Componentes gigantes (máximo 300 líneas)
- Props sin tipos
- Hardcodear URLs de API

---

## 🎯 Siguiente Paso

1. Revisa este documento
2. Entra a Notion (Florian te invita)
3. Ve las tareas asignadas
4. Clona el repo
5. Comienza con Header + Feed

**¿Preguntas? Comenta en Notion.**

---

**¡Que Dios bendiga este proyecto y cada alma que sea alcanzada!** 🙏
