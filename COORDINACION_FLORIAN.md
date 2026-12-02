# 🎯 COORDINACIÓN DEL PROYECTO - Florian (Orquestador)

**Rol:** Coordinador/Product Manager + Deploy  
**Equipo:** Tú (Backend + Orquestación), Claude (Backend), Musse (Frontend)  

---

## 📊 ESTRUCTURA DEL EQUIPO

```
Florian (Tú)
├── Orquestación (Coordinar avance)
├── Testing (Verificar que funcione todo)
├── Deploy (Push a Netlify)
└── Decisiones Finales

Claude (Backend)
├── API Endpoints
├── Base de Datos (Neon)
├── Integración YouTube (después)
├── Emails automáticos (después)
└── Escalabilidad

Musse (Frontend)
├── Interfaz Visual
├── Componentes React
├── UX/Responsivo
├── Testing en Browser
└── Bug fixes visual
```

---

## 🔄 FLUJO DE TRABAJO

### SEMANA 1: MVP BASIC

**Paralelo:**
- Claude: Backend API ✅ (LISTO)
- Musse: Frontend UI (COMENZANDO)
- Tú: Coordinar + Integración

**Hitos:**
- [ ] Lunes: Musse comienza Header + Feed
- [ ] Miércoles: Musse: Feed + Like + Lead Modal
- [ ] Viernes: Integración completa + Testing
- [ ] Viernes: Deploy a Netlify

---

## 🧪 TU CHECKLIST COMO COORDINADOR

### ANTES DE CADA SEMANA
- [ ] Revisar avance en Notion
- [ ] Comunicar bloqueadores entre Claude y Musse
- [ ] Verificar que API endpoints estén listos
- [ ] Revisar código antes de merge

### TESTING LOCAL
```bash
# Terminal 1: Frontend
cd viento_recio
npm run dev

# Terminal 2: Backend (opcional, Netlify Functions corren automático)
# O usar Postman para probar endpoints

# Terminal 3: Git
git status
```

### VERIFICACIÓN
- [ ] ¿El feed carga contenido?
- [ ] ¿Se puede dar like?
- [ ] ¿Se puede capturar leads?
- [ ] ¿Es responsive en móvil?
- [ ] ¿No hay errores en consola?

---

## 💬 COMUNICACIÓN (Notion)

### Base de Datos: "Tareas del Proyecto"

| Tarea | Asignado | Estado | Prioridad | Fecha |
|-------|----------|--------|-----------|-------|
| Crear Header | Musse | In Progress | Alta | 03/12 |
| Feed Component | Musse | To Do | Alta | 05/12 |
| Integrar API | Musse | To Do | Alta | 06/12 |
| Fix API CORS | Claude | Done | Alta | 02/12 |

### Updates Diarios (Comentario en la Tarea)
Cada persona escribe:
- ✅ Qué completó
- 🏗️ Qué está haciendo
- 🚧 Bloqueadores
- 📅 Próximos pasos

---

## 🔧 CÓMO RESOLVER CONFLICTOS

### Git Conflicts
```bash
# Si hay conflicto en merge
git status
# Editar archivos conflictivos
git add .
git commit -m "resolve: merge conflict en App.tsx"
```

### Si Musse y Claude chocan en API
1. Revisar `/api/README.md` (documento de verdad)
2. Comunicar cambios en Notion inmediatamente
3. Actualizar documentación si cambio la API

### Si UI no consume API correctamente
```bash
# Florian verifica
curl http://localhost:3000/.netlify/functions/content
# Si falla: revisar con Claude
# Si está bien: revisar código Musse
```

---

## 🚀 DEPLOY A NETLIFY

### Paso 1: Verificar que Todo Funcione Local
```bash
npm run build  # Debe completar sin errores
npm run preview  # Verificar que se ve bien
```

### Paso 2: Commit & Push
```bash
git add .
git commit -m "feat: versión MVP del frontend"
git push origin main
```

### Paso 3: Netlify Deploy (Automático)
1. Ve a https://app.netlify.com
2. Tu sitio debería estar desplegándose automáticamente
3. Espera ~3 minutos
4. Verifica que funcione: https://tu-site.netlify.app

### Paso 4: Testing en Producción
- Listar iglesias: ✅
- Ver feed: ✅
- Dar like: ✅
- Capturar lead: ✅
- Responsive móvil: ✅

---

## 🐛 DEBUG CHECKLIST

### "No carga el feed"
1. ¿Verifica que API está en Netlify? → Revisa logs en Netlify
2. ¿DATABASE_URL está en Netlify environment?
3. ¿Neon base de datos está activa?
4. ¿URL de API es correcta en React?

```bash
# Test API direct
curl https://tu-site.netlify.app/.netlify/functions/content
```

### "Lead capture no funciona"
1. ¿Email válido?
2. ¿Respuesta de API tiene `success: true`?
3. ¿Neon table `leads` existe?
4. ¿Validación en frontend?

### "Estilos rotos en móvil"
1. Revisa responsive design
2. `npm run build` y verifica dist/
3. Clearear caché del navegador (Ctrl+Shift+Delete)

---

## 📈 MÉTRICAS DE ÉXITO (MVP)

### Funcional
- ✅ API endpoints funcionan 100%
- ✅ Frontend consume API sin errores
- ✅ Responsivo en móvil/desktop
- ✅ Zero console errors

### Performance
- ✅ Carga < 3 segundos
- ✅ Scroll infinito sin lag
- ✅ Like/comentario responde inmediato

### UX
- ✅ Interfaz clara y limpia
- ✅ Botón lead capture visible
- ✅ Mensajes de error claros

---

## 🗓️ TIMELINE SUGERIDO

### Semana 1: MVP Básico
- Día 1-2: Musse Header + Feed
- Día 3: Musse Like + Comments
- Día 4: Musse Lead Modal
- Día 5: Integration + Testing
- Día 5: Deploy

### Semana 2: Pulir + Funcionalidades Extras
- Página Iglesias
- Filtros avanzados
- Búsqueda
- Share buttons (WhatsApp, Facebook)

### Semana 3: Monetización (Después)
- Integrar Stripe (si Pastor lo aprueba)
- Dashboard admin
- Analytics

---

## 📋 CHECKLIST FINAL ANTES DE DEPLOY

**Backend (Claude)**
- [ ] Todos los endpoints funcionan
- [ ] Variables de entorno en Netlify
- [ ] Database en Neon está activa
- [ ] Logs sin errores

**Frontend (Musse)**
- [ ] Componentes completos
- [ ] API integrada
- [ ] Responsive design
- [ ] No hay console errors
- [ ] Loading states visible

**Integración (Tú)**
- [ ] API y Frontend hablan entre sí
- [ ] Datos fluyen correctamente
- [ ] Testing en local 100%
- [ ] README actualizado

**Deploy (Tú)**
- [ ] Commit final
- [ ] Push a main
- [ ] Netlify despliega automático
- [ ] Testing en producción
- [ ] Comunicar a equipo

---

## 🔐 SECRETOS/VARIABLES (Florian Gestiona)

En Netlify → Settings → Build & Deploy → Environment:

```
DATABASE_URL = postgresql://user:pass@...neon.tech/db
ADMIN_KEY = tu-clave-secreta-123
YOUTUBE_API_KEY = (agregará Claude después)
SENDGRID_API_KEY = (agregará Claude después)
```

**Nunca pushear al repo.** Estos van en Netlify environment solamente.

---

## 💡 TIPS DE LIDERAZGO

✅ **Comunica claramente en Notion**
- No suposiciones
- Detalles técnicos cuando sea necesario
- Celebra completiones

✅ **Revisa code antes de merge**
- Verifica que siga convenciones
- Que no quiebre API
- Que sea limpio y legible

✅ **Desbloquea rápidamente**
- Si Musse está bloqueado, Claude ayuda
- Si hay duda, pregunta
- Decisiones rápidas > perfección lenta

❌ **Evita estos errores**
- Pushear credenciales al repo
- Mergear código sin revisar
- Decisiones sin comunicar
- Dejar bloqueadores sin resolver

---

## 🙏 VISIÓN FINAL

```
Código limpio
     ↓
API escalable (Claude)
     ↓
UI hermosa (Musse)
     ↓
Coordinación clara (Tú)
     ↓
Deploy automático
     ↓
🌍 Millones de almas alcanzadas
```

**Este es un movimiento, no solo un proyecto.**

---

## 📞 Contacto Rápido

**En Notion:**
- 🔴 Bloqueador: Comenta URGENTE
- 🟡 Duda: Comenta inmediatamente
- 🟢 Update: Comenta diario

**En Git:**
- Commits claros en la description
- Branches por feature

**En persona:**
- Sync semanal (si es posible)

---

**¡A construir el Reino! 🙏**
