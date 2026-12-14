# Despliegue de SOSDEV en Cloudflare Pages

Rama: `migration/cloudflare-pages`. Produccion actual (`master`) NO fue modificada.

## Arquitectura
- Frontend Next.js con exportacion estatica a `out/`. No requiere Node ni Docker en produccion.
- `functions/api/contact.ts`: API POST, validacion, honeypot, Turnstile y envio HTTPS mediante Resend.
- `functions/api/health.ts`: GET healthcheck.
- `public/_redirects`: `/` -> `/es` (308).
- `public/_headers`: cabeceras de seguridad equivalentes al servidor Next anterior.
- `public/_routes.json`: solo `/api/*` ejecuta Functions; el resto se sirve como estatico.

## Requisitos previos
1. Cuenta Cloudflare con acceso a DNS de `sosdev.com.co` y repositorio GitHub `SOSDEV-SAS/Portafolio-SOSDEV`.
2. Crear cuenta Resend, verificar dominio/remitente de envio y generar API key. Los registros SPF/DKIM no deben romper el correo existente.
3. Crear widget Cloudflare Turnstile, autorizar los hostnames de prueba y produccion. Obtener site key y secret key.

## Configurar nuevo proyecto Pages (sin cambiar aun DNS)
1. Cloudflare > Workers & Pages > Create > Pages > Connect to Git. Autorizar la organizacion SOSDEV-SAS.
2. Seleccionar `Portafolio-SOSDEV` y, para pruebas de esta rama, usar `migration/cloudflare-pages` como production branch del proyecto de pruebas (NO asociar todavia el dominio).
3. Build command: `npm run build`.
4. Build output directory: `out`. Root directory: `/`.
5. Build environment variable: `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Se incorpora al HTML en tiempo de compilacion.
6. Variables/secrets runtime para **Production** y **Preview**, segun corresponda:
   - `TURNSTILE_SECRET_KEY` (secret)
   - `RESEND_API_KEY` (secret)
   - `RESEND_FROM_EMAIL` (texto; remitente verificado)
   - `CONTACT_TO` (texto; correo que recibe las solicitudes)
7. Desplegar y visitar la URL `*.pages.dev`. Probar ambos idiomas, cada ruta, iconos, SEO, contacto (mensaje real) y /api/health.
8. Para el test de Turnstile, autorizar el hostname exacto de Pages; no exponer secretos con prefijo NEXT_PUBLIC_.
9. Comprobar que el formulario no recibe 403 (Origin), 400 (Turnstile) ni 502 (Resend). Limitar POST /api/contact con reglas WAF/rate limiting de Cloudflare segun el plan, ya que el limiter en memoria de Next no se traslada a Workers.

## Corte final
1. Revisar el despliegue de pruebas y el resultado del build. Mantener el servicio Docker actual en ejecucion mientras se prueba.
2. Al aprobar, fusionar la rama en `master` y establecer `master` como rama de produccion de Pages.
3. Agregar a Pages los dominios `sosdev.com.co` y (si procede) `www.sosdev.com.co`.
4. Actualizar solo los DNS de esos hostnames con la configuracion indicada por Cloudflare. NO tocar MX, TXT de correo, ni registros de n8n/homelab.
5. Verificar HTTPS, rutas, formulario y recepcion de correo con el dominio real. Solo entonces detener el contenedor anterior.

## Desarrollo local
```bash
npm ci
npm run build        # Genera out/ (sitio estatico)
npx wrangler pages dev out    # Para probar Pages Functions localmente (requiere Wrangler y variables)
```
`npm run dev` sirve para desarrollar el frontend Next, pero el POST /api/contact solo funciona bajo Pages Functions.
Usar `.dev.vars` local (ignorado por Git), nunca commitear llaves.

### Advertencias
- No se ha ejecutado una compilacion desde este asistente: verificar la accion de GitHub y el build de Cloudflare antes de cambiar DNS.
- Resend y Turnstile deben configurarse para que el formulario funcione. Sin ellos, el frontend puede verse, pero la API rechaza el envio.
- El `Dockerfile` fue eliminado en esta rama: el `master` conserva intacta la configuracion del homelab.
- No hay garantia absoluta de disponibilidad, pero Pages no depende de que el homelab permanezca encendido.
