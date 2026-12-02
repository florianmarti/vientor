# 🔌 REFERENCIA RÁPIDA DE API

**Para Musse (Frontend): Cómo consumir la API**

---

## 🌐 URLs BASE

```typescript
// Desarrollo local (Netlify Functions)
const API_BASE = 'http://localhost:3000/.netlify/functions';

// Producción
const API_BASE = 'https://tu-site.netlify.app/.netlify/functions';
```

---

## 📡 ENDPOINTS

### 1️⃣ GET IGLESIAS
```typescript
// Listar todas las iglesias
const response = await fetch(`${API_BASE}/churches?city=bogota&limit=20&offset=0`);
const data = await response.json();

// Respuesta
{
  success: true,
  total: 5,
  data: [
    {
      id: 1,
      name: "Viento Recio",
      slug: "viento-recio",
      city: "Bogota",
      country: "Colombia",
      pastor_name: "Juan García",
      phone: "+57 300 1234567",
      latitude: 4.7110,
      longitude: -74.0721,
      website: "https://iglesia.com",
      youtube_channel: "https://youtube.com/@iglesia",
      created_at: "2026-12-02T10:30:00Z"
    }
  ]
}
```

**Parámetros:**
- `city` (string, opcional): Filtrar por ciudad
- `limit` (number, default 50): Máximo 100
- `offset` (number, default 0): Para paginación

---

### 2️⃣ GET CONTENIDO (Feed)
```typescript
// Feed global de testimonios, prédicas, etc
const response = await fetch(`${API_BASE}/content?type=testimony&limit=20&offset=0`);
const data = await response.json();

// Respuesta
{
  success: true,
  total: 20,
  data: [
    {
      id: 1,
      church_id: 1,
      type: "testimony",
      title: "De adicto a discípulo",
      description: "Mi historia de transformación...",
      youtube_id: "dQw4w9WgXcQ",
      youtube_url: "https://youtube.com/watch?v=dQw4w9WgXcQ",
      thumbnail_url: "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
      duration_seconds: 240,
      author_name: "Carlos",
      author_story: "Carlos estuvo 10 años en las drogas...",
      likes: 245,
      shares: 89,
      views: 1200,
      created_at: "2026-12-02T10:30:00Z",
      church_name: "Viento Recio",
      church_slug: "viento-recio"
    }
  ]
}
```

**Parámetros:**
- `type` (string): 'testimony' | 'sermon' | 'prayer' | 'song' | 'baptism' | 'event'
- `church_id` (number): Filtrar por iglesia específica
- `limit` (number, default 20)
- `offset` (number, default 0)

---

### 3️⃣ POST AGREGAR LEAD
```typescript
// Capturar persona interesada
const response = await fetch(`${API_BASE}/add-lead`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: "nuevo@ejemplo.com",
    full_name: "Laura Rodríguez",
    phone: "+57 310 5678901",
    interest_type: "salvation",  // "salvation", "prayer_request", "join_church", "information"
    message: "Quiero conocer a Jesús",
    nearest_church_id: 1
  })
});

const data = await response.json();

// Respuesta exitosa
{
  success: true,
  message: "Gracias por tu interés. Te contactaremos pronto.",
  data: {
    id: 1,
    email: "nuevo@ejemplo.com",
    full_name: "Laura Rodríguez",
    created_at: "2026-12-02T10:35:00Z"
  }
}

// Si email duplicado
{
  success: false,
  error: "Este email ya está registrado"
}
```

**Validaciones:**
- Email: requerido, debe ser válido
- Nombre: opcional
- Teléfono: opcional
- Mensaje: opcional

---

### 4️⃣ POST DAR LIKE
```typescript
// Dar like a un contenido
const response = await fetch(`${API_BASE}/like-content`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    content_id: 1
  })
});

const data = await response.json();

// Respuesta
{
  success: true,
  data: {
    id: 1,
    likes: 246  // Contador actualizado
  }
}
```

---

### 5️⃣ POST AGREGAR COMENTARIO
```typescript
// Comentar en contenido
const response = await fetch(`${API_BASE}/add-comment`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    content_id: 1,
    author_name: "Ana",
    author_email: "ana@ejemplo.com",
    text: "Esta historia me inspiró mucho"
  })
});

const data = await response.json();

// Respuesta
{
  success: true,
  message: "Comentario guardado. Será revisado antes de publicar.",
  data: {
    id: 1,
    content_id: 1,
    author_name: "Ana",
    text: "Esta historia me inspiró mucho",
    created_at: "2026-12-02T10:40:00Z"
  }
}
```

**Validaciones:**
- Text: 2-1000 caracteres
- Author: requerido
- Email: opcional pero recomendado

---

## 🎯 CASOS DE USO (Código Ejemplo)

### Case 1: Cargar Feed Infinito
```typescript
import { useEffect, useState } from 'react';

export const Feed = () => {
  const [content, setContent] = useState([]);
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadMore = async () => {
    setLoading(true);
    const response = await fetch(
      `/.netlify/functions/content?limit=20&offset=${offset}`
    );
    const data = await response.json();
    setContent([...content, ...data.data]);
    setOffset(offset + 20);
    setLoading(false);
  };

  useEffect(() => {
    loadMore();
  }, []);

  return (
    <div>
      {content.map(item => (
        <ContentCard key={item.id} {...item} />
      ))}
      {loading ? <Spinner /> : <button onClick={loadMore}>Cargar más</button>}
    </div>
  );
};
```

### Case 2: Like Button
```typescript
const handleLike = async (contentId: number) => {
  try {
    const response = await fetch('/.netlify/functions/like-content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content_id: contentId })
    });
    const data = await response.json();
    
    if (data.success) {
      // Actualizar contador de likes
      setLikes(data.data.likes);
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error al dar like. Intenta de nuevo.');
  }
};

<button onClick={() => handleLike(1)}>❤️ {likes}</button>
```

### Case 3: Modal Lead Capture
```typescript
const handleLeadSubmit = async (e) => {
  e.preventDefault();
  
  try {
    const response = await fetch('/.netlify/functions/add-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: formData.email,
        full_name: formData.name,
        phone: formData.phone,
        interest_type: 'salvation',
        message: formData.message
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      alert('¡Gracias! Te contactaremos pronto.');
      closeModal();
    } else {
      alert(data.error);
    }
  } catch (error) {
    alert('Error. Intenta de nuevo.');
  }
};
```

---

## ⚠️ MANEJO DE ERRORES

```typescript
// Siempre envolver en try-catch
try {
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.error || 'Error desconocido');
  }
  
  return data;
} catch (error) {
  console.error('API Error:', error);
  // Mostrar mensaje amigable al usuario
  alert('Algo salió mal. Intenta de nuevo.');
  return null;
}
```

---

## 🔄 PATRÓN RECOMENDADO

Crear un servicio centralizado:

```typescript
// src/services/api.ts

const API_BASE = import.meta.env.VITE_API_BASE || 
  '/.netlify/functions';

export const api = {
  async getChurches(city?: string, limit = 20, offset = 0) {
    const params = new URLSearchParams({ limit, offset });
    if (city) params.append('city', city);
    
    const res = await fetch(`${API_BASE}/churches?${params}`);
    return res.json();
  },

  async getContent(type?: string, limit = 20, offset = 0) {
    const params = new URLSearchParams({ limit, offset });
    if (type) params.append('type', type);
    
    const res = await fetch(`${API_BASE}/content?${params}`);
    return res.json();
  },

  async addLike(contentId: number) {
    const res = await fetch(`${API_BASE}/like-content`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content_id: contentId })
    });
    return res.json();
  },

  async addLead(lead: any) {
    const res = await fetch(`${API_BASE}/add-lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead)
    });
    return res.json();
  },

  async addComment(contentId: number, comment: any) {
    const res = await fetch(`${API_BASE}/add-comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content_id: contentId, ...comment })
    });
    return res.json();
  }
};
```

**Usar en componentes:**
```typescript
const { data } = await api.getContent('testimony');
```

---

## 📌 NOTAS IMPORTANTES

✅ **Haz**
- Validar email antes de enviar
- Mostrar loading state mientras esperas
- Manejar errores con mensajes claros
- Usar cache si es posible

❌ **Evita**
- Hardcodear URLs
- Olvidar try-catch
- Mostrar errores técnicos al usuario
- Llamadas innecesarias a API

---

**¿Preguntas? Comenta en Notion o contacta a Claude.**
