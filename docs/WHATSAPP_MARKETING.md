# Campañas comerciales WhatsApp

## Primera entrega

En /notificaciones, pestaña Campañas WhatsApp: resumen de audiencias calculado en servidor sin devolver datos personales; biblioteca de borradores persistentes; editor con vista previa ilustrativa y auditoría de creación/edición. La señal de Cliente se comparte con /clientes; los conteos abarcan toda la base, no solo los primeros 1000. Se conserva el criterio no CANCELED de las métricas existentes. La integración Chatwoot fue retirada en la migración n8n (ver contrato vigente al final).

## Plantillas

Los borradores son propuestas, no plantillas aprobadas. Crear la versión oficial en WhatsApp Manager (Marketing), idioma exacto, nombre técnico, cuerpo, ejemplo de variable 1 (nombre), encabezado opcional con muestra de imagen, pie opcional y URL fija de Alentó. Solicitar aprobación; luego configurar y verificar el flujo correspondiente en n8n, cuando se apruebe la implementación de campañas. La imagen del borrador en esta primera versión es solo una elección de tipo de encabezado; no se almacena archivo ni se sincroniza con Meta. No usar variables arbitrarias para sustituir el texto aprobado.

## Límites de la entrega

No existe endpoint de envío comercial ni capacidad de aprobar plantillas desde Alentó. El registro de autorización comercial WhatsApp (distinto de Push/OTP/pedidos), prueba real, sincronización de catálogo Meta/Chatwoot, cola duradera, bajas, frecuencia, horarios, revalidación y estadísticas son fases siguientes. No inferir autorización por teléfono o compra. La vista Historial indica explícitamente que todavía no está habilitada. No se modifica el motor de avisos operativos ni se agregan secretos. La migración es aditiva y requiere backup y despliegue de alento-app después de CI.

## Archivos

- src/components/WhatsAppMarketingManager.tsx
- src/app/api/whatsapp-marketing/route.ts (solo ADMIN)
- src/lib/customerCommercialSegment.ts
- src/lib/whatsappMarketingDraft.ts
- prisma/schema.prisma / 20261130020000_whatsapp_marketing_drafts

Validación: reglas de segmentación y borradores con Vitest; validación visual y funcional en producción pendiente.

## Indicador de desarrollo — 2026-12-01

Campañas WhatsApp muestra una etiqueta «Módulo en desarrollo» junto al título y un aviso de funciones en construcción, en todas sus pestañas. Se conserva el aviso de preparación comercial y el bloqueo de envíos; no se modifican APIs, permisos, datos ni otros canales. Cambio visual reversible, sin migración. Validación visual en producción pendiente.

### Automatizaciones WhatsApp n8n exclusivas — 2026-12-08
Rama feat/n8n-whatsapp-automations. Siete webhooks por configuración AppSetting existente; los registros legacy conservan imágenes pero requieren guardar URL y activar explícitamente tras despliegue. Sin fallback Chatwoot. N8N_WEBHOOK_SECRET (mínimo 32), opcional N8N_ALLOWED_ORIGIN (por defecto https://app-alento-n8n.ofjkyi.easypanel.host); HTTPS /webhook/ sin redirecciones. Variables piloto N8N_ORDER_CREATED_ENABLED y N8N_ORDER_CREATED_WEBHOOK_URL quedan obsoletas. n8n administra nombres, idioma, botones y variables. Prueba ADMIN con teléfono autorizado, datos ficticios, enlaces deliberadamente inválidos; aceptación no equivale a entrega. Registro persistente AppSetting por evento y último intento; sin reintentos ambiguos, conservar imágenes anteriores para entregas tardías. Google review: 60 minutos, primera compra, estado COMPLETED, cola existente sin restablecer trabajos, sin reintentos ambiguos. El programador interno de Alentó consulta la cola cada minuto; no necesita Schedule Trigger de n8n ni endpoint externo. La propuesta inicial de bloqueo interno queda revocada: Alentó solo dispara webhooks y la gestión del envío reside en n8n; Push no interviene. No se cambian campañas o Push, ni infraestructura ni pedidos reales. Pendientes aprobación V3, pruebas integrales de siete plantillas, CI y revisión de PR. No fusionar ni desplegar sin autorización.

### Automatizaciones WhatsApp — contrato n8n (2026-12-08)
Ver docs/HANDOFF.md y docs/DEPLOYMENT.md (PR #23) como referencia vigente de los siete eventos, configuración, pruebas y corte. No hay integración directa Chatwoot ni dependencia de plantillas/versiones Meta o de consentimiento comercial interno en el despachador de eventos. La reseña conserva 60 minutos tras el cierre de la primera compra. Push PWA, OTP y campañas en borrador son independientes. Notifier legacy se conserva hasta retiro posterior autorizado. CI de la revisión pendiente; no desplegado.

**Actualización PR #23 (2026-12-08):** Alentó App programa y ejecuta internamente las reseñas de primera compra a los 60 minutos del cierre; n8n únicamente recibe el webhook. Ver contrato vigente en docs/HANDOFF.md y docs/DEPLOYMENT.md. No se requiere disparador periódico externo. CI de revisión pendiente, no desplegado.
