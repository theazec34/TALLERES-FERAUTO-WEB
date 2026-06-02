# Talleres Ferauto Web

Landing de conversion para `Talleres Ferauto Castuera` con `Next.js + React + Tailwind`.

## Funcionalidades
- Landing moderna orientada a conversion.
- Formulario de presupuesto con validacion y proteccion anti-spam.
- Integracion real de leads:
  - Email via Resend.
  - CRM via webhook.
- WhatsApp:
  - Enlace directo prellenado para reserva.
  - Webhook para respuestas automaticas (Twilio o Meta Cloud API).
- SEO local (metadata, JSON-LD, robots y sitemap).

## Desarrollo local
```bash
npm install
npm run dev
```

## Variables de entorno
1. Copia `.env.example` a `.env.local`.
2. Completa credenciales de email, CRM y proveedor WhatsApp.

## Despliegue en Vercel
1. Sube el repositorio a GitHub.
2. En Vercel, importa el proyecto.
3. Configura todas las variables de entorno de `.env.example`.
4. Deploy.
5. Configura webhook de WhatsApp:
   - Twilio: URL `https://TU_DOMINIO/api/whatsapp-webhook`
   - Meta: URL `https://TU_DOMINIO/api/whatsapp-webhook`, verify token = `META_VERIFY_TOKEN`

## Flujo de lead
1. Usuario envia formulario.
2. API `/api/leads` valida + clasifica prioridad.
3. API envia lead a email y CRM.
4. API devuelve URL WhatsApp prellenada para confirmar reserva.
5. (Opcional) Bot envia acuse automatico por WhatsApp al cliente.

## Galeria de fotos
- La galeria prioriza `public/images/` y usa fallback automatico a `app/api/gallery/[id]` en desarrollo.
- Copia sugerida de fotos a `public/images/` (PowerShell):
```powershell
New-Item -ItemType Directory -Force -Path ".\public\images"
Copy-Item "C:\Users\alfre\.cursor\projects\c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto\assets\c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-db1d1973-5757-45cf-ae2f-3bc3fafa330c.png" ".\public\images\restauracion-1.png"
Copy-Item "C:\Users\alfre\.cursor\projects\c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto\assets\c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-78d6d0e1-3174-4da8-9b03-5763a2f590c4.png" ".\public\images\restauracion-2.png"
Copy-Item "C:\Users\alfre\.cursor\projects\c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto\assets\c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-83f5d716-6a50-4036-b98b-6490c406bb18.png" ".\public\images\restauracion-3.png"
Copy-Item "C:\Users\alfre\.cursor\projects\c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto\assets\c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-d64220d2-580e-4ffd-a3bd-13be170052d1.png" ".\public\images\restauracion-final-1.png"
Copy-Item "C:\Users\alfre\.cursor\projects\c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto\assets\c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-9b7520e4-bcb8-4109-a1d0-f219ea74e1b2.png" ".\public\images\restauracion-final-2.png"
Copy-Item "C:\Users\alfre\.cursor\projects\c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto\assets\c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-e9afb79b-8783-4ef9-baff-dcb451d3e3bd.png" ".\public\images\multimedia-1.png"
Copy-Item "C:\Users\alfre\.cursor\projects\c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto\assets\c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-7ae51c76-c274-4a84-9038-dd8ed935c3e5.png" ".\public\images\multimedia-2.png"
Copy-Item "C:\Users\alfre\.cursor\projects\c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto\assets\c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-05fc171c-185a-4c01-9d5c-050db7633aeb.png" ".\public\images\mantenimiento.png"
```

## Ver la web en local
```bash
npm install
npm run dev
```
Abrir `http://localhost:3000`.
