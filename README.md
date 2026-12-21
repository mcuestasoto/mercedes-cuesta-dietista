# Mercedes Cuesta · Web profesional

Sitio web profesional en producción para mi actividad como dietista, desarrollado con HTML, CSS y JavaScript.

🌐 **Demo:** https://mercedes-cuesta-dietista.vercel.app

[![Preview de la web profesional de Mercedes Cuesta](assets/images/og-mercedes-cuesta.png)](https://mercedes-cuesta-dietista.vercel.app)

![CI](https://github.com/mcuestasoto/mercedes-cuesta-dietista/actions/workflows/ci.yml/badge.svg)

## Sobre el proyecto

Proyecto frontend real desarrollado sin frameworks ni paso de build, con foco en una implementación ligera, accesible y fácil de mantener.

La web incluye navegación responsive, componentes interactivos, páginas legales, SEO técnico, optimización de recursos y despliegue en Vercel.

## Aspectos técnicos destacados

- **Accesibilidad:** HTML semántico, navegación por teclado, estados `focus-visible`, skip link, soporte de `prefers-reduced-motion` y atributos ARIA en los componentes interactivos.
- **Responsive:** layouts adaptados a distintos tamaños de pantalla e imágenes responsive mediante `srcset` y `sizes`.
- **Rendimiento:** imágenes en AVIF, WebP y JPEG, tipografía WOFF2 autoalojada y carga optimizada de recursos.
- **Privacidad:** sin cookies. Las visitas se cuentan con Vercel Web Analytics, que no usa cookies ni identifica a nadie.
- **SEO:** metadatos Open Graph y Twitter Card, datos estructurados JSON-LD, canonical, sitemap y `robots.txt`.
- **Seguridad:** Content Security Policy, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y otras cabeceras configuradas en Vercel.
- **Arquitectura:** header, footer y navegación auxiliar con una única fuente en `partials/`, copiados en cada página por `tools/sync-partials.mjs`. Llegan ya escritos en el HTML (sin saltos de diseño al cargar y visibles sin JavaScript) y el CI comprueba que no se desincronizan.
- **Calidad de código:** ESLint, Stylelint y html-validate integrados en GitHub Actions.

## Stack

- HTML5
- CSS3
- JavaScript
- Vercel
- GitHub Actions

Sin frameworks ni dependencias de producción.

## Estructura

```txt
mercedes-cuesta-dietista/
├── index.html
├── 404.html
├── styles/
│   └── main.css
├── scripts/
│   └── main.js
├── tools/
│   └── sync-partials.mjs  # copia partials/ en cada página
├── partials/
│   ├── header.html
│   ├── footer.html
│   └── back-to-home.html
├── assets/
│   ├── images/
│   ├── fonts/        # Poppins y Montserrat + licencias OFL
│   └── logo/         # favicon e iconos de la web
├── pages/
│   ├── aviso-legal.html
│   ├── privacidad.html
│   └── cookies.html
├── .github/workflows/ci.yml
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── vercel.json
└── package.json
```

## Desarrollo local

```sh
npm install
npm run lint
npm run serve
```

Tras modificar cualquier archivo de `partials/`, ejecuta `npm run partials` para actualizar todas las páginas. `npm run lint` falla si alguna página ha quedado desactualizada.

## Sobre el contenido

El repositorio se publica como proyecto de portfolio para mostrar el desarrollo técnico de una web profesional en producción.

El diseño, los textos y las imágenes pertenecen a Mercedes Cuesta y no están autorizados para su reutilización fuera de este contexto.

Las tipografías Poppins y Montserrat se distribuyen bajo la SIL Open Font License 1.1. Los textos completos están en `assets/fonts/LICENSE-poppins.txt` y `assets/fonts/LICENSE-montserrat.txt`.
