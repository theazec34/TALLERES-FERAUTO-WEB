# Contexto del proyecto: Talleres Ferauto Castuera

## Objetivo
Crear una web moderna y funcional para `Talleres Ferauto` usando `React + Next.js + Tailwind`, enfocada en conversión y SEO local.

## Stack técnico acordado
- Framework: `Next.js` (App Router)
- UI: `React`
- Estilos: `Tailwind CSS`
- SEO técnico: metadata de Next, `robots.js`, `sitemap.js`, JSON-LD local business
- Hosting: `Vercel`

## Requisitos funcionales
- Landing moderna.
- Botón de WhatsApp visible y fijo.
- Sección de solicitar presupuesto/reserva.
- Sección de opiniones.
- Sección de servicios.
- Sección de trabajos reales (galería visual).
- SEO local para búsquedas de taller mecánico en la zona.

## Datos oficiales del negocio
- Nombre: `Talleres Ferauto Castuera`
- Teléfono fijo: `924 76 17 15`
- WhatsApp/móvil: `647 952 037`
- Dirección: `Calle Irlanda 36, Castuera, Sevilla`

## Horario
- Lunes: `9:00-14:00` y `16:00-20:00`
- Martes: `9:00-14:00` y `16:00-20:00`
- Miércoles: `9:00-14:00` y `16:00-20:00`
- Jueves: `9:00-14:00` y `16:00-20:00`
- Viernes: `9:00-14:00` y `16:00-20:00`
- Sábado: `CERRADO`
- Domingo: `CERRADO`

## Social proof (opiniones públicas usadas)
- Recomendado por el `86%` (`6 opiniones`)
- Nombres visibles de referencia:
  - `Elena Hidalgo Flores`
  - `Isa Hidalgo Benítez`
  - `Isabel Fernández González`

## Galería de trabajos reales
- Restauración y pintura de furgoneta clásica (proceso y resultado final).
- Instalación multimedia y cámara de marcha atrás.
- Fotografía de mantenimiento (cambio de aceite).
- Estrategia de carga:
  - Producción: `public/images/*`.
  - Desarrollo/fallback: `GET /api/gallery/[id]`.

## Agente de reserva por WhatsApp
- Endpoint principal: `POST /api/leads`
- Compat endpoint: `POST /api/whatsapp-reserva` (redirige a `/api/leads`)
- Función:
  - Recibe datos del formulario y honeypot anti-bot.
  - Valida y sanitiza campos obligatorios.
  - Aplica rate limiting básico por IP.
  - Calcula prioridad (`ALTA` o `NORMAL`) según palabras clave.
  - Envía lead por email (Resend) y CRM (webhook).
  - Devuelve URL WhatsApp prellenada para abrir en nueva pestaña.

## WhatsApp Pro (respuestas automáticas)
- Webhook: `GET/POST /api/whatsapp-webhook`
- Soporte para proveedores:
  - `Twilio WhatsApp`
  - `Meta WhatsApp Cloud API`
- Respuesta automática:
  - Acuse de recibo y franja horaria de atención.

## Variables de entorno críticas
- `RESEND_API_KEY`
- `RESEND_FROM`
- `LEADS_EMAIL_TO`
- `CRM_WEBHOOK_URL`
- `WHATSAPP_PROVIDER` (`twilio` o `meta`)
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM`
- `META_WHATSAPP_ACCESS_TOKEN`
- `META_PHONE_NUMBER_ID`
- `META_VERIFY_TOKEN`

## Pendientes de mejora (siguiente iteración)
- Añadir analytics (GA4 o Plausible).
- Añadir imágenes reales del taller y portada Open Graph.
- Añadir panel interno para gestión de leads.
- Revisar consistencia de provincia/ubicación en ficha de negocio.

## Benchmark del entorno (junio 2026)
- Muchas webs locales tienen:
  - Listado amplio de servicios por especialidad.
  - Formularios de contacto/cita más detallados.
  - Blog/noticias para SEO de largo recorrido.
  - Más pruebas de confianza (certificaciones, años de experiencia, volumen de reseñas).
- Diferenciación actual de este proyecto:
  - Arquitectura moderna (`Next.js`) y rápida.
  - Flujo de lead omnicanal (web + email + CRM + WhatsApp).
  - Webhook para respuestas automáticas en WhatsApp (Twilio/Meta).
