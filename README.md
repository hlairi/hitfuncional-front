# HIT Training Platform - Frontend

Frontend React + TypeScript para la plataforma HIT FUNCIONAL.

## 🚀 Inicio Rápido

```bash
npm install
npm run dev  # http://localhost:5173
```

## 🏗️ Build

```bash
npm run build  # Output: ./dist
```

## 🌐 Variables de Entorno

Crear `.env.production`:
```env
VITE_API_URL=https://api.hitfuncional.com
```

## 📦 Deploy

### Vercel
```bash
vercel --prod
```

### Netlify
```bash
npm run build
netlify deploy --prod --dir=dist
```

---

**Ver documentación completa en:** `/README.md` (raíz del proyecto)
