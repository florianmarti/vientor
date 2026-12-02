# 🎯 INICIO PARA MUSSE - Frontend/UX

**De:** Florian (Orquestador)  
**Para:** Musse (Frontend)  
**Proyecto:** Red de Iglesias Cristianas  
**Prioridad:** ALTA - Comenzar HOY  

---

## 📌 RESUMEN EJECUTIVO

**Qué es:** Red social de testimonios cristianos que va a impactar millones de almas.

**Tu rol:** Crear la interfaz React (UI/UX) que consume la API backend.

**Estado actual:**
- ✅ Backend API completamente listo (7 endpoints)
- ✅ Base de datos Neon configurada
- ✅ Todo documentado
- ⏳ Falta: Frontend/UI (TÚ)

**Tiempo estimado:** 5 días para MVP

---

## 🚀 COMIENZA AHORA

### PASO 1: Lee Documentación (30 min)
1. `INSTRUCCIONES_MUSSE.md` - Tu guía completa
2. `API_REFERENCE.md` - Cómo consumir la API (ejemplos de código)
3. `api/README.md` - Especificación técnica de endpoints

### PASO 2: Clona y Actualiza (5 min)
```bash
git clone https://github.com/florianmarti/vientor.git
cd vientor
git pull origin main
npm install
npm run dev
# http://localhost:5173
```

### PASO 3: Comienza a Codear (Hoy)
```bash
git checkout -b feature/frontend-ui

# Comienza con estos componentes en este orden:
1. Header (src/components/Header.tsx)
2. Feed (src/pages/Feed.tsx)
3. ContentCard (src/components/ContentCard.tsx)
4. LeadModal (src/components/LeadModal.tsx)
```

### PASO 4: Commits Diarios
```bash
git add .
git commit -m "feat: agregar Header con navegación"
git push origin feature/frontend-ui

# Cada componente = 1 commit
```

---

## 🎯 MVP: QUÉ NECESITAS HACER

| # | Componente | Prioridad | Fecha | Estado |
|----|-----------|-----------|-------|--------|
| 1 | Header | ALTA | Hoy | To Do |
| 2 | Feed (GET /content) | ALTA | Día 2-3 | To Do |
| 3 | ContentCard | ALTA | Día 2 | To Do |
| 4 | LeadModal | ALTA | Día 3 | To Do |
| 5 | Like Button | ALTA | Día 3 | To Do |
| 6 | ChurchesPage | MEDIA | Día 4 | To Do |
| 7 | Responsive Design | ALTA | Día 4-5 | To Do |
| 8 | Testing | MEDIA | Día 5 | To Do |

---

## 🔌 API LISTA PARA CONSUMIR

**Base URL:**
```typescript
const API_BASE = '/.netlify/functions';
```

**Endpoints disponibles:**

### GET Feed
```typescript
fetch('/.netlify/functions/content?type=testimony&limit=20&offset=0')
  .then(r => r.json())
  .then(data => console.log(data.data)) // Array de testimonios
```

### GET Iglesias
```typescript
fetch('/.netlify/functions/churches?city=bogota&limit=20')
  .then(r => r.json())
  .then(data => console.log(data.data)) // Array de iglesias
```

### POST Like
```typescript
fetch('/.netlify/functions/like-content', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ content_id: 1 })
})
```

### POST Lead
```typescript
fetch('/.netlify/functions/add-lead', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'usuario@ejemplo.com',
    full_name: 'Juan',
    interest_type: 'salvation'
  })
})
```

**Ver más:** `API_REFERENCE.md`

---

## 🎨 DISEÑO GUÍA

### Colores
```
Primario: #6366f1 (Indigo)
Secundario: #10b981 (Verde)
Acento: #f59e0b (Ámbar)
Fondo: #ffffff / #f9fafb
Texto: #1f2937
```

### Tipografía
- Headings: Inter Bold
- Body: Inter Regular
- Responsive: Mobile-first

### Componentes
- Botones: border-radius 8px
- Cards: Sombra suave, 12px
- Inputs: Border inferior only

---

## 📂 ESTRUCTURA DE CARPETAS

```
src/
├── components/
│   ├── Header.tsx          ← Comienza aquí
│   ├── ContentCard.tsx
│   ├── LeadModal.tsx
│   └── FilterBar.tsx
├── pages/
│   ├── Feed.tsx
│   └── Churches.tsx
├── services/
│   └── api.ts              ← Centraliza llamadas API
├── hooks/
│   └── useFeed.ts          ← Custom hook para feed
├── App.tsx
└── main.tsx
```

---

## 💻 CÓDIGO EJEMPLO

### Header (src/components/Header.tsx)
```typescript
import { FC, useState } from 'react';

export const Header: FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm sticky top-0">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        {/* Logo */}
        <div className="text-2xl font-bold text-indigo-600">
          🕊️ Viento Recio
        </div>

        {/* Nav Desktop */}
        <nav className="hidden md:flex gap-6">
          <a href="#feed" className="hover:text-indigo-600">Feed</a>
          <a href="#iglesias" className="hover:text-indigo-600">Iglesias</a>
          <a href="#contacto" className="hover:text-indigo-600">Contacto</a>
        </nav>

        {/* CTA Button */}
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
          Quiero conocer a Jesús
        </button>

        {/* Menu Mobile */}
        <button 
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          ☰
        </button>
      </div>
    </header>
  );
};
```

### ContentCard (src/components/ContentCard.tsx)
```typescript
import { FC, useState } from 'react';

interface ContentCardProps {
  id: number;
  title: string;
  author_name: string;
  church_name: string;
  thumbnail_url: string;
  likes: number;
  duration_seconds: number;
}

export const ContentCard: FC<ContentCardProps> = ({
  id,
  title,
  author_name,
  church_name,
  thumbnail_url,
  likes: initialLikes,
  duration_seconds
}) => {
  const [likes, setLikes] = useState(initialLikes);

  const handleLike = async () => {
    const res = await fetch('/.netlify/functions/like-content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content_id: id })
    });
    const data = await res.json();
    if (data.success) setLikes(data.data.likes);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition">
      {/* Thumbnail */}
      <div className="relative bg-black aspect-video">
        <img 
          src={thumbnail_url} 
          alt={title}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <button className="bg-white rounded-full w-16 h-16 flex items-center justify-center hover:bg-gray-100">
            ▶️
          </button>
        </div>
        <span className="absolute bottom-2 right-2 bg-black text-white text-xs px-2 py-1 rounded">
          {Math.floor(duration_seconds / 60)}:{String(duration_seconds % 60).padStart(2, '0')}
        </span>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-bold text-lg mb-2 line-clamp-2">{title}</h3>
        <p className="text-sm text-gray-600 mb-2">{author_name}</p>
        <p className="text-xs text-gray-500 mb-4">{church_name}</p>

        {/* Actions */}
        <div className="flex gap-4">
          <button 
            onClick={handleLike}
            className="flex items-center gap-1 text-red-500 hover:text-red-600"
          >
            ❤️ {likes}
          </button>
          <button className="flex items-center gap-1 text-blue-500 hover:text-blue-600">
            💬 Comentar
          </button>
          <button className="flex items-center gap-1 text-green-500 hover:text-green-600">
            📤 Compartir
          </button>
        </div>
      </div>
    </div>
  );
};
```

---

## 🔧 CONVENCIONES

```typescript
// Componentes: PascalCase
const ContentCard = () => {}

// Funciones: camelCase
const handleLike = () => {}

// Constantes: UPPER_SNAKE_CASE
const API_BASE = '/.netlify/functions'

// Props siempre tipadas
interface Props {
  title: string;
  likes: number;
}

// Usar Tailwind para estilos
<div className="bg-white rounded-lg shadow-sm p-4">
```

---

## ✅ CHECKLIST DIARIO

### Día 1 (Hoy)
- [ ] Lee `INSTRUCCIONES_MUSSE.md` completo
- [ ] Lee `API_REFERENCE.md`
- [ ] Clona repo y `npm install`
- [ ] Comienza Header
- [ ] Primer commit

### Día 2
- [ ] Header completo + responsive
- [ ] Comienza Feed
- [ ] ContentCard basic
- [ ] Integra GET /content

### Día 3
- [ ] Feed con scroll infinito
- [ ] Like button funcional
- [ ] LeadModal (formulario)
- [ ] POST /add-lead funcionando

### Día 4
- [ ] ChurchesPage
- [ ] Filtros
- [ ] Responsive en móvil
- [ ] Testing general

### Día 5
- [ ] Bug fixes
- [ ] Polish UI
- [ ] Testing final
- [ ] PR a main

---

## 🐛 SI ALGO FALLA

### "API retorna 404"
```
→ Verifica que DATABASE_URL esté en Netlify
→ Verifica que SQL de schema.sql fue ejecutado
→ Contacta a Florian o Claude
```

### "Datos no cargan"
```
→ Abre DevTools → Console
→ Verifica error exacto
→ Verifica fetch URL es correcta
→ Verifica CORS si es necesario
```

### "Tailwind no funciona"
```
→ Verifica que tailwind.config está en raíz
→ Clearear caché: npm run build
→ Reiniciar dev server
```

---

## 🚀 CÓMO SUBIR TRABAJO

```bash
# 1. Crear rama
git checkout -b feature/nombre-feature

# 2. Código + commits frecuentes
git add .
git commit -m "feat: descripción corta"

# 3. Push
git push origin feature/nombre-feature

# 4. PR en GitHub
# Florian revisa y merge a main

# 5. Después de merge, actualiza local
git checkout main
git pull origin main
```

---

## 📞 COMUNICACIÓN

**Florian** coordina todo en Notion.

**Si tienes dudas:**
1. Revisa `INSTRUCCIONES_MUSSE.md` primero
2. Revisa `API_REFERENCE.md`
3. Comenta en Notion
4. Continúa sin bloqueos

---

## 🎁 RESOURCES ÚTILES

- React 19: https://react.dev
- Tailwind: https://tailwindcss.com
- Vite: https://vitejs.dev
- TypeScript: https://www.typescriptlang.org
- Fetch API: https://developer.mozilla.org/es/docs/Web/API/Fetch_API

---

## 🙏 VISIÓN

Este proyecto va a impactar **millones de almas** con testimonios de fe reales.

Tu UI es lo que hace que eso sea posible.

**¡Comienza ahora! Que Dios te guíe.** 🕊️

---

**Repo:** https://github.com/florianmarti/vientor  
**Rama principal:** `main`  
**Branch para trabajar:** `feature/frontend-ui`
