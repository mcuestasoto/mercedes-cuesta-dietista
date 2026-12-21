// Copia las piezas comunes (cabecera, pie y «Volver al inicio») dentro de
// cada página, para que lleguen ya escritas en el HTML: sin saltos al
// cargar y visibles aunque no haya JavaScript.
//
// La fuente única sigue siendo partials/*.html. Tras cambiar una pieza:
//   npm run partials          → actualiza todas las páginas
//   npm run partials:check    → falla si alguna página está desactualizada (CI)
import { readFileSync, writeFileSync } from 'node:fs';

const PAGES = ['index.html', '404.html', 'pages/aviso-legal.html', 'pages/privacidad.html', 'pages/cookies.html'];
const BLOCK = /^([ \t]*)<!-- include (\S+) -->\n[\s\S]*?^[ \t]*<!-- \/include -->$/gm;
const check = process.argv.includes('--check');
const stale = [];

for (const page of PAGES) {
  const html = readFileSync(page, 'utf8');
  const next = html.replace(BLOCK, (_, indent, src) => {
    const body = readFileSync(src.replace(/^\//, ''), 'utf8').trimEnd()
      .split('\n').map((line) => (line ? indent + line : line)).join('\n');
    return `${indent}<!-- include ${src} -->\n${body}\n${indent}<!-- /include -->`;
  });
  if (next !== html) {
    stale.push(page);
    if (!check) writeFileSync(page, next);
  }
}

if (check && stale.length) {
  console.error(`Piezas comunes desactualizadas en: ${stale.join(', ')}. Ejecuta «npm run partials».`);
  process.exit(1);
}
console.log(check ? 'Piezas comunes al día.' : `Actualizadas: ${stale.join(', ') || 'ninguna'}.`);
