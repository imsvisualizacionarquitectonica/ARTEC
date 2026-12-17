# Vivienda Vallines · Propuesta
Dossier web estático (HTML + JS + visor 3D). No requiere compilar.

## Publicar con GitHub Pages
1. Crea un repositorio en GitHub y sube todo el contenido de esta carpeta a la rama `main`.
2. Settings > Pages > Source: **GitHub Actions** (el workflow ya está en `.github/workflows/pages.yml`).
3. Tras el primer despliegue, la web queda en `https://TU-USUARIO.github.io/TU-REPO/`.
4. Settings > Pages: activa **Enforce HTTPS**.

## Cabeceras de seguridad
GitHub Pages no permite cabeceras HTTP propias. Por eso `index.html` lleva la política CSP y el referrer en `<meta>`. Para tener también HSTS, X-Frame-Options y `frame-ancestors`, sirve la web desde Cloudflare Pages o Netlify (`_headers`) o Vercel (`vercel.json`), ya incluidos.

## Documentación protegida
`ESTADO-ACTUAL-protegido.zip` está cifrado con AES-256 y contiene la documentación real (planos originales con datos de propiedad y parcela, memorias, licencia, suministros y fotos). La contraseña no se guarda en el repositorio: se comparte aparte. Los planos se publican como SVG sin esos datos (`planos-svg/`); los PDF solo están dentro del ZIP.
