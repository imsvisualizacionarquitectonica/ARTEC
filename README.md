# ARTEC · Proyectos

Web estática que reúne en un solo sitio las webs de los proyectos:

| Página | Carpeta | Repositorio de origen |
|---|---|---|
| Portada ARTEC | `/` | — |
| Vivienda en Peñalagos | `/penalagos/` | PENALAGOS |
| Vivienda en Vallines | `/vivienda-vallines/` | Vivienda-Vallines |
| Benavente 32 | `/norix-villas/` | NORIX-VILLAS |

Cada proyecto se ha copiado tal cual; solo se añadió en su cabecera el enlace «← ARTEC» (`comun/volver.css`).

## Publicar
Settings → Pages → Source: **GitHub Actions** (workflow en `.github/workflows/pages.yml`). Activa **Enforce HTTPS**.
URL: `https://imsvisualizacionarquitectonica.github.io/ARTEC/`

## Notas
- `vivienda-vallines/ESTADO-ACTUAL-protegido.zip` está cifrado (AES-256); la contraseña se comparte aparte.
- `.github/secret_scanning.yml` excluye los SVG de planos (falsos positivos del escáner por datos base64), como ya hacía el repositorio de Vallines.
- `_headers` y `vercel.json` de cada proyecto solo tienen efecto en Cloudflare/Netlify/Vercel; en GitHub Pages la CSP va en `<meta>`.
