# Módulos exclusivos de Alentó Pizza

> **Vigencia 2026-12-08 (corrección posterior):** El responsable confirmó mediante captura el despliegue de 459e8aec y la eliminación de alento-notifier en EasyPanel (Quality CI #469 aprobado). Servicios visibles: alento-app, alento-db, n8n, n8n-db y n8n-runner. Notificaciones: Alentó App → n8n → Meta/WhatsApp; reseñas programadas internamente. Se conserva la Dashboard App de Chatwoot como integración independiente de consulta, con CHATWOOT_DASHBOARD_KEY; no reinstalar el notifier ni el antiguo código de envío Chatwoot. Los registros anteriores que indican retirar la Dashboard App quedan sustituidos. Ver HANDOFF.md y DEPLOYMENT.md.

Última revisión de continuidad de integraciones: 2026-12-13.

Este documento define qué partes del repositorio pertenecen a la operación particular de **Alentó Pizza** y no forman parte del núcleo genérico/reutilizable de una futura distribución comercial del proyecto para otras pizzerías.

La regla es deliberada: el producto base debe poder operar como sistema de pizzería sin exigir infraestructura externa de Alentó ni exponer propiedad intelectual de su receta.

## Regla de producto

El núcleo replicable puede incluir:

- catálogo y Menú;
- POS;
- pedidos;
- Cocina;
- clientes;
- pagos y Caja básica;
- configuración de sede y domicilios;
- experiencia pública;
- reparto y seguimiento;
- usuarios y roles;
- cupones;
- mecanismos de extensión para integraciones.

Los módulos descritos a continuación se consideran **extensiones exclusivas de Alentó** y no deben copiarse automáticamente a una edición genérica.

---

## 1. Preparación de masa y receta Alentó

Superficies actuales:

- `/masa`;
- `GET/POST/PATCH/DELETE /api/dough-preparations`; DELETE solo para borradores sin lote, auditado; los registros contabilizados se conservan;
- modelo `DoughPreparation`;
- gramajes de bolas;
- porcentajes de hidratación y demás ingredientes;
- composición del **ADN Alentó** mostrada por la interfaz.

Motivo de exclusión:

- contiene una receta y proceso propio de Alentó Pizza;
- los porcentajes, gramajes y ADN forman parte del know-how operativo de la marca;
- no es una capacidad necesaria para que el software genérico gestione una pizzería.

### Regla

Una versión replicable/comercial:

- **NO** debe incluir la receta, porcentajes, gramajes ni composición del ADN de Alentó;
- **NO** debe distribuir el historial `DoughPreparation` como funcionalidad estándar;
- si en el futuro se desea ofrecer producción/recetas a terceros, debe crearse un módulo parametrizable distinto, sin valores ni fórmulas de Alentó.

En el repositorio operativo de Alentó, `/masa` permanece válido y está protegido para `ADMIN` y `KITCHEN`.

---

## 2. Ecosistema WhatsApp / Meta / n8n

Superficies actuales: /notificaciones, /api/notification-templates, /api/notification-images/**, src/lib/notificationTemplates.ts, src/lib/notifier.ts (despachador activo), src/lib/n8nDispatch.ts y src/lib/reviewScheduler.ts. Variables N8N_WEBHOOK_SECRET y N8N_ALLOWED_ORIGIN opcional. OTP por MAKE_WHATSAPP_OTP_WEBHOOK_URL es independiente. El núcleo genérico funciona con automatizaciones desactivadas; el fallo del proveedor no bloquea pedidos. n8n administra plantillas y envío; Alentó programa reseñas y conserva la cola. Una futura edición genérica debe ofrecer un adaptador de mensajería sin imponer credenciales ni infraestructura de Alentó.

---

## 3. Chatwoot independiente — Dashboard App de consulta

Integración utilizada por el responsable. Página `/integraciones/chatwoot`, API GET `/api/integrations/chatwoot/customer`, mapa `src/components/ChatwootCustomerRouteMap.tsx`. La página recibe contexto del iframe Chatwoot autorizado, consulta la API con `x-alento-chatwoot-key` y muestra datos comerciales, Club, direcciones, rutas y pedidos. Requiere `CHATWOOT_DASHBOARD_KEY`, distinta del secreto n8n. No envía mensajes, no requiere notifier ni las antiguas credenciales de API Chatwoot. Conservar esta integración y sus contratos; no retirar sin autorización específica y revisión de consumidores.

## Qué NO significa “exclusivo”

No significa que estos módulos deban borrarse del repositorio operativo de Alentó.

Significa que:

1. permanecen disponibles para Alentó;
2. se protegen y mantienen como código de la instalación actual;
3. no se consideran requisito de cierre del producto genérico;
4. no deben copiarse por defecto cuando se prepare una versión para terceros;
5. nunca se deben publicar secretos, claves, URLs privadas ni receta propietaria en documentación comercial.

---

## Regla para futuras IAs/desarrolladores

Antes de preparar una versión reutilizable, fork, paquete comercial o instalación para otra pizzería:

1. leer este documento;
2. excluir o sustituir los módulos aquí listados;
3. conservar solamente contratos/adaptadores genéricos cuando sea necesario;
4. revisar que no queden fórmulas, imágenes, nombres de plantilla, dominios, secretos o configuraciones exclusivas de Alentó;
5. verificar que POS → Pedidos → Cocina → Pago/Caja → Reparto funcione sin estas extensiones.

## Continuidad de integraciones — 2026-11-29 (histórico, sustituido por corte n8n del 2026-12-08)

Se trasladaron app, DB y notifier; Chatwoot, Meta/WhatsApp y Make conservaron su infraestructura/configuración. La app usa `NOTIFIER_WEBHOOK_URL=http://app_alento_alento-notifier:3000/events` con secreto compartido. El dominio público del notifier no es requisito de ese flujo; no retirarlo sin inventario de consumidores. WhatsApp real confirmado por responsable. OTP y sincronización Make pendientes de prueba específica. No duplicar schedulers ni cambiar tokens válidos por rutina. Ver `services/notifier/README.md`.

## Centro de marketing WhatsApp — primera entrega

Navegación Marketing y comunicaciones con Push, Campañas WhatsApp y Automatizaciones. `customerCommercialSegment.ts` comparte la señal de Clientes y el resumen server-side de audiencias; se mantiene la regla histórica, incluidos pedidos no cancelados. Clientes lista hasta 1000 registros; el resumen comercial consulta todos, por lo que puede diferir por alcance. Teléfono presente no implica válido ni autorizado. Borradores persistentes y auditados con `WhatsAppMarketingTemplate` (migración aditiva `20261130020000_whatsapp_marketing_drafts`), categoría Marketing implícita, variable de nombre, encabezado planeado, pie y URL fija. No se envían mensajes; Meta sigue siendo fuente de aprobación. Pendientes: consentimiento WhatsApp independiente y revocación, catálogo aprobado sincronizado, imágenes y envío de prueba, cola comercial, límites, métricas e historial real. No altera Notifier ni automatizaciones vigentes. Backup previo y CI antes de desplegar.

### Preparaciones Alentó
La fórmula y tamaños existentes se centralizan en src/lib/doughRecipe.ts; ADN oficial y preparación de masa se integran mediante InventoryProductionBatch y /api/produccion-inventario. Conservar su carácter exclusivo; excluir las fórmulas de cualquier distribución genérica. Registros contabilizados no editables ni eliminables; reversión restringida a ADMIN. Ver docs/INVENTORY.md.

La pantalla de Preparación distingue planificación y producción real. Se puede guardar, editar y eliminar un borrador sin lote; registrar el lote bloquea su preparación permanentemente, incluso después de una reversión. La eliminación de borrador no contabiliza mermas físicas. Fórmula fija y componentes compartidos; ver docs/INVENTORY.md.

### Automatizaciones WhatsApp — contrato n8n (2026-12-08)
Ver docs/HANDOFF.md y docs/DEPLOYMENT.md (PR #23) como referencia vigente de los siete eventos, configuración, pruebas y corte. No hay integración directa Chatwoot ni dependencia de plantillas/versiones Meta o de consentimiento comercial interno en el despachador de eventos. La reseña conserva 60 minutos tras el cierre de la primera compra. Push PWA, OTP y campañas en borrador son independientes. Registro histórico previo a la retirada confirmada del notifier el 2026-12-08; prevalece la nota de vigencia inicial. Ver HANDOFF.md para estado de validación.

**Actualización PR #23 (2026-12-08):** Alentó App programa y ejecuta internamente las reseñas de primera compra a los 60 minutos del cierre; n8n únicamente recibe el webhook. Ver contrato vigente en docs/HANDOFF.md y docs/DEPLOYMENT.md. No se requiere disparador periódico externo. CI de revisión pendiente, no desplegado.

### Ficha Chatwoot y contrato de consulta 1.1

Ver HANDOFF.md para alcance y pruebas. La ficha sin navegación interna usa el mismo GET autenticado y mantiene los campos históricos. activeOrders, historyOrders, club y detalles estructurados se agregan sin cambiar el significado de orders. Es consulta para colaboradores; no usar esta clave ni esta respuesta completa directamente como credencial/contexto del agente IA. La API de n8n con mínimo privilegio se diseñará por separado.

### Presentación clara de la ficha Chatwoot — 2026-12-08

La ficha integrada conserva su estructura y contrato 1.1, con paleta clara del sistema visual Alentó. No modifica la API ni las credenciales. Ver HANDOFF.md para aprobación, comprobaciones, despliegue y reversión.

### Presentación V3 de la ficha Chatwoot — 2026-12-08

Tema claro con encabezado de marca y color semántico. Pedidos activos e históricos siempre visibles, sin desplegables de pedido; se mantienen mapa y dirección completa opcionales. Conserva contrato 1.1 y credenciales. Ver HANDOFF.md.
