#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🧹 Limpiando caché del frontend...');

// Limpiar node_modules/.vite si existe
const viteCachePath = path.join(__dirname, 'node_modules', '.vite');
if (fs.existsSync(viteCachePath)) {
  fs.rmSync(viteCachePath, { recursive: true, force: true });
  console.log('✅ Caché de Vite limpiado');
}

// Limpiar dist si existe
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  fs.rmSync(distPath, { recursive: true, force: true });
  console.log('✅ Carpeta dist limpiada');
}

console.log('🎉 Caché limpiado. Reinicia el servidor con: npm run dev'); 