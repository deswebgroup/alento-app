# Arquitectura de Alentó App

## Directiva Android vigente

Decisión vigente 2026-12-24, aprobada por el responsable: una sola APK Alentó Pizza, origen https://alentopizza.com, desarrollo Android nativo en main, misma interfaz web, sesión, roles, permisos y API. No duplicar negocio. Pro y Clientes como productos separados quedan descontinuados. PR #33 fusionado en 0960954; [Quality CI #557](https://github.com/deswebgroup/alento-app/actions/runs/51660375291) y [Android CI #11](https://github.com/deswebgroup/alento-app/actions/runs/51660375277) aprobados. APK 0.1.5-pilot, code 6, paquete com.alentopizza.mobile.customer.pilot; TWA actual, no GPS nativo integrado. Despliegue iniciado por responsable, no confirmado. Firma y prueba física pendientes. Restricciones web y subdominios antiguos aún presentes; retirar tras inventario, transición y validación. Rama móvil fusionada, eliminación manual pendiente (conector sin operación). Historial técnico en 11de9ef y PR #33; no seguir instrucciones históricas. No modificar producción sin autorización.

Punto canónico: [docs/MOBILE_CHECKLIST.md](https://github.com/deswebgroup/alento-app/blob/main/docs/MOBILE_CHECKLIST.md). Las entradas fechadas anteriores son historial, no instrucciones operativas; prevalece esta directiva. Mantener reglas de negocio y operación web sin cambios.

## Separación móvil — primera entrega parcial

Alcance aprobado por responsable. Rama feat/mobile-access-isolation desde 279f987 (Quality CI 49679352822 success). Primera entrega: identificación por Host exacto, login compartido con modo fijo, raíz Pro redirige a login o módulo por rol, raíz cliente no prioriza staff, middleware bloquea autenticación cruzada. Sin cambios de cookies, schema, DNS ni EasyPanel. No constituye aislamiento completo: faltan inventario y control de rutas/API, excepciones middleware, CSRF/proxy, carrito, DAL, SEO, pruebas de integración y APK Pro. Host no prueba identidad de APK. No desplegar ni fusionar. Pruebas unitarias añadidas; ejecución CI pendiente. Reversión: descartar rama. Siguiente: completar políticas y pruebas antes de habilitar orígenes. 

> **Vigencia 2026-12-08 (corrección posterior):** El responsable confirmó mediante captura el despliegue de 459e8aec y la eliminación de alento-notifier en EasyPanel (Quality CI #469 aprobado). Servicios visibles: alento-app, alento-db, n8n, n8n-db y n8n-runner. Notificaciones: Alentó App → n8n → Meta/WhatsApp; reseñas programadas internamente. Se conserva la Dashboard App de Chatwoot como integración independiente de consulta, con CHATWOOT_DASHBOARD_KEY; no reinstalar el notifier ni el antiguo código de envío Chatwoot. Los registros anteriores que indican retirar la Dashboard App quedan sustituidos. Ver HANDOFF.md y DEPLOYMENT.md.

Producción desde 2026-11-29: nueva VPS, repositorio oficial vigente `deswebgroup/alento-app` y rama `main`. EasyPanel `app_alento`, PostgreSQL 18 y app en red privada; notifier retirado según corte del 2026-12-08. Chatwoot y Make permanecen externos. Ver `docs/MASTER_MIGRATION_GUIDE.md` (registro de ejecución), `docs/INSTALLATION_AND_RECOVERY.md` y `docs/BACKUPS_AND_RECOVERY.md`. WhatsApp y Push reales confirmados por el responsable; backups horario y diario manuales exitosos. Pendientes: verificar ejecuciones automáticas, restore aislado, Make, y ausencia de escrituras/polling del origen.

Flujo vigente en código: navegador HTTPS → Traefik → alento-app HTTP :3000 → PostgreSQL 18 (:5432); eventos WhatsApp: alento-app → n8n HTTPS autenticado → Meta/WhatsApp. reviewScheduler procesa la cola de reseñas en PostgreSQL. EasyPanel respalda PostgreSQL en Google Drive; CI usa PostgreSQL 16 efímero. Retirada física del notifier confirmada según registro del 2026-12-08; services/notifier no existe en el árbol de main verificado el 2026-12-13.

Este documento describe la arquitectura actual y las decisiones que deben respetarse al continuar el desarrollo.

## Objetivo

Alentó App es la plataforma operativa y comercial de Alentó Pizza. Debe centralizar:

- POS;
- catálogo;
- clientes;
- pedidos;
- Cocina;
- pagos;
- Caja;
- cupones;
- configuración;
- experiencia pública;
- futuras recetas, inventario, costos e integraciones.

La plataforma debe poder adaptarse a otros restaurantes sin reescribir su núcleo.

## Principio obligatorio: reutilización antes de implementación

La aplicación está en producción y no se deben crear flujos paralelos cuando ya existe una fuente de verdad reutilizable.

Antes de implementar cualquier ajuste se debe:

- buscar componentes, helpers, endpoints, validadores, presentadores y reglas existentes;
- extender la implementación compartida cuando represente la misma acción;
- conservar contratos y compatibilidad con datos históricos;
- mantener la validación crítica en servidor;
- revisar todos los consumidores activos del dato o flujo modificado;
- preferir cambios incrementales y reversibles sobre refactorizaciones masivas.

Para configuración persistida de pedidos, los lectores deben tolerar versiones históricas. Por ejemplo, los combos antiguos pueden conservar `pizza.flavor`, mientras los nuevos pueden incluir `pizza.flavors`; la capa de presentación compartida debe resolver ambas formas.

Ver `AGENTS.md` para las reglas operativas completas y el mapa de fuentes compartidas vigentes.

## Stack

- Next.js 15.
- React 19.
- TypeScript.
- Tailwind CSS 4.
- Prisma 6.
- PostgreSQL.
- EasyPanel/VPS.

## Infraestructura actual

- Proyecto EasyPanel: `app_alento`.
- Servicio web: `alento-app`.
- PostgreSQL: `alento-db`.
- URL pública canónica: `https://alentopizza.com`.
- EasyPanel aloja el servicio `alento-app`; cualquier subdominio técnico adicional debe tratarse como alias y no como fuente canónica.

## Arquitectura de dominio vigente

La decisión de producto es utilizar un solo dominio principal.

Estructura canónica:

```text
alentopizza.com/
├── experiencia pública
├── menú
├── carrito
├── checkout
└── seguimiento

alentopizza.com/interno
├── login
├── POS
├── Pedidos
├── Cocina
├── Clientes
├── Caja
├── Menú administrativo
├── Cupones
└── Configuración
```

No diseñar módulos internos suponiendo que cada uno necesita un dominio propio.

## Separación público / interno

El contenido público y el sistema interno pueden vivir en la misma aplicación Next.js, pero deben tener responsabilidades y permisos claramente separados.

La experiencia pública podrá consumir catálogo, precios, cobertura y creación de pedidos autorizada.

El sistema interno deberá requerir sesión y rol para páginas y APIs.

Ver `docs/AUTH_ROLES_AND_PUBLIC_APP.md`.

## Clientes vs usuarios internos

`Customer` representa a quien compra.

Los empleados usan un modelo independiente (`User`) y nunca reutilizan `Customer` como cuenta administrativa.

La primera versión de autenticación ya está implementada:

- colaboradores: correo + contraseña;
- clientes: teléfono + OTP de WhatsApp;
- cookies de sesión separadas;
- roles internos múltiples;
- middleware de protección;
- administración de usuarios en `/usuarios`.

## Roles objetivo iniciales

- `ADMIN`
- `POS`
- `KITCHEN`
- `CASHIER`
- `DRIVER`

La autorización debe validarse en servidor, no solo ocultando elementos de UI.

## Módulos actuales

### `/`

Home pública principal. Si existe sesión de colaborador, redirige a la superficie interna permitida por sus roles.

### `/menu`

Catálogo público oficial y configurador.

### `/cart`

Carrito público y entrada al selector de modalidad/domicilio.

### `/club`

Club Alentó para invitados y clientes autenticados.

### `/login`

Acceso unificado cliente/colaborador.

### `/cuenta`

Información privada del cliente autenticado.

### `/seguimiento/[token]`

Seguimiento público firmado de un pedido.

### `/interno`

Punto de Venta protegido para ADMIN, POS y CASHIER.

### `/interno/menu`

Administración interna del catálogo, solo ADMIN.

### `/pedidos`

Dashboard operativo de pedidos, pagos, edición, impresión y asignación de repartidor.

### `/cocina`

Preparación por cantidades y transición PREPARING → PREPARED → READY.

### `/caja`

Dinero efectivamente recibido.

### `/clientes`

Gestión comercial de clientes.

### `/cupones`

Administración de descuentos.

### `/configuracion`

Configuración operativa, tarifas, medios de pago y sede.

### `/configuracion?section=personalizacion`

Configuración visual pública integrada, solo ADMIN. `/personalizacion` es un redirect de compatibilidad. Componente `PersonalizationPanel`; guardados separados de `pos_settings`.

### `/usuarios`

Administración de colaboradores, roles y permisos, solo ADMIN.

### `/repartidor/pedido/[token]`

Superficie firmada del repartidor para verificar el pedido e informar salida/llegada.

### `/pedidos/[id]/imprimir`

Comprobante térmico 80 mm.

## Principio crítico: configuración estructurada

Cada orden debe conservar exactamente qué se vendió.

`OrderItem.configuration` es la fuente estructurada para pizzas, combos y futuras recetas/costos.

Nunca reconstruir inventario o costos desde texto visible del ticket.

Ver `docs/ORDER_DATA_INTEGRITY.md`.

## Creación de pedidos

`POST /api/orders` es la entrada principal del POS.

Debe:

- validar modalidad;
- validar cliente/dirección cuando aplique;
- validar zona;
- validar medio de pago seleccionado;
- validar configuración estructurada;
- recalcular precios;
- aplicar descuentos;
- crear pedido y líneas de forma transaccional;
- asignar consecutivo comercial global;
- crear pago inicial como pendiente cuando corresponda.

Los pedidos nuevos nacen directamente en `PREPARING`.

## Consecutivo comercial

`Order.id` es técnico.

`Order.sequenceNumber` es el número comercial compartido por todos los canales.

`OrderSequence.current` mantiene el contador global.

Ejemplo:

```text
POS-0001
WEB-0002
POS-0003
```

El prefijo proviene de `Order.source` y el número nunca se separa por canal.

Ver `docs/ORDER_NUMBERING.md`.

## Flujo de estados

### Domicilio

```text
PREPARING
→ PREPARED
→ READY
→ OUT_FOR_DELIVERY
→ ARRIVED
→ DELIVERED
→ COMPLETED
```

### Recoger / Local

```text
PREPARING
→ PREPARED
→ READY
→ COMPLETED
```

Cocina es responsable de `PREPARING`, `PREPARED` y el paso a `READY`.

Pedidos gestiona las etapas posteriores a `READY`.

## Pagos

Un medio de pago seleccionado no equivale a ingreso recibido.

`Payment.status = PAID` y `paidAt` representan un ingreso real.

Caja distingue el cobro histórico del dinero neto todavía recibido. Un cobro real se conserva por `paidAt`; una devolución se registra por separado en `PaymentRefund` y afecta el neto en `refundedAt`.

Eliminar un pago ingresado por error es un borrado físico y debe sacarlo de Caja, pero queda prohibido cuando ese pago ya tiene devoluciones.

Ver `docs/PAYMENTS_AND_CASH.md`.

## Edición de pedidos

La edición debe preservar la integridad estructurada.

Actualmente se permite modificar modalidad, tarifa, cantidades y agregar productos simples. Si la modificación afecta trabajo ya iniciado, la orden puede regresar a `PREPARING`.

La futura edición completa de pizzas/combos debe reutilizar los mismos configuradores estructurados del POS.

## Eliminación y cancelación

Cancelar conserva trazabilidad con estado `CANCELED`.

Eliminar borra físicamente el pedido y sus dependencias. El backend elimina pagos y líneas antes de la orden dentro de una transacción.

Estas dos acciones no deben confundirse.

## Experiencia pública

La experiencia pública ya existe y debe seguir reutilizando el mismo motor comercial.

Actualmente están implementados Home, menú, configurador, carrito, Club y el paso de domicilio con Google Maps/Routes.

El checkout público crea órdenes reales mediante `POST /api/public-checkout` con `Order.source=WEB`, consecutivo global compartido y recálculo server-side de catálogo, precios, cupones, cobertura y configuración estructurada.

`POST /api/orders` continúa siendo el endpoint interno del POS y fija `source=POS`. No exponerlo directamente como contrato público ni crear un segundo motor comercial.

## Escala tipográfica operativa

Desde 2026-09-22, las interfaces operativas de Alentó deben evitar microtexto excesivo.

Escala base definida en `src/app/globals.css`:

- `--ui-text-micro: 10px`: ayudas muy secundarias;
- `--ui-text-label: 11px`: rótulos y etiquetas;
- `--ui-text-control: 13px`: inputs, selects y botones;
- `--ui-text-body: 14px`: texto normal;
- `--ui-text-status: 16px`: estados y acciones;
- `--ui-text-title: 20px`: títulos de bloque.

Reglas:

- no usar texto operativo por debajo de 10 px;
- evitar `font-black` en tamaños pequeños;
- preferir `font-semibold` / `font-bold` para controles y etiquetas;
- `font-synthesis: none` está activo globalmente para evitar negrillas sintéticas borrosas;
- usar las clases `alento-ui-micro`, `alento-ui-label`, `alento-ui-control`, `alento-ui-body`, `alento-ui-status` y `alento-ui-title` antes de inventar nuevos tamaños;
- si un texto es funcional o necesario para operar, debe priorizar legibilidad sobre densidad;
- `globals.css` contiene una capa de compatibilidad para clases heredadas: `text-[7px]` y `text-[8px]` se elevan a 10 px, `text-[9px]` a 11 px y negrillas pequeñas `font-black` se normalizan a peso 700;
- la impresión térmica queda excluida de esa compatibilidad porque tiene requisitos físicos distintos;
- al modificar un componente heredado, preferir migrarlo gradualmente a las clases semánticas en lugar de seguir agregando tamaños arbitrarios.

## Sincronización reactiva entre módulos

Los cambios de datos compartidos no deben depender de F5.

Desde 2026-09-22 existe `src/lib/liveDataEvents.ts` como señal ligera entre superficies abiertas:

- `CustomEvent` actualiza componentes en la misma pestaña;
- `localStorage/storage` propaga el cambio a otras pestañas o ventanas;
- polling silencioso periódico funciona como respaldo para cambios originados en procesos que todavía no emiten el evento;
- foco y regreso de visibilidad fuerzan una comprobación inmediata.

Scopes vigentes:

- `orders`;
- `customers`;
- `club`;
- `account`.

Ejemplo: eliminar, cancelar, editar o registrar un pago en Pedidos emite una señal para Pedidos/Clientes/Club/Perfil. Clientes vuelve a consultar su listado y, si hay una ficha abierta, vuelve a cargar ese cliente sin mostrar una pantalla de carga.

`LivePageRefresh` acepta `scopes` y debe usarse en páginas server que dependan de datos mutables.

Regla de implementación:

- después de una mutación exitosa, actualizar primero la superficie local y luego llamar `emitLiveDataChange(...)`;
- no usar recarga completa del navegador;
- conservar polling moderado como respaldo, no como único mecanismo;
- los refrescos silenciosos no deben provocar parpadeos de loading.

## Integraciones

Chatwoot debe actuar como canal de atención, no como un segundo motor de pedidos.

Cualquier integración futura debe terminar utilizando las mismas reglas comerciales y el mismo modelo de Order.

## Portabilidad

Para que el proyecto pueda replicarse o comercializarse, separar siempre:

### Núcleo reutilizable

- motor de pedidos;
- estados;
- configuración estructurada;
- pagos;
- permisos;
- inventario/costos futuros;
- interfaces operativas.

### Configuración por negocio

- marca;
- logos;
- colores;
- catálogo;
- precios;
- tarifas;
- medios de pago;
- usuarios;
- dominio;
- secretos e infraestructura.

La arquitectura actual es una instalación por negocio. No introducir multi-tenancy sin una decisión explícita y un diseño separado.

## Seguridad

Ya existen:

- usuarios internos;
- hash scrypt de contraseñas;
- login/logout;
- cookies HttpOnly firmadas;
- páginas internas protegidas;
- APIs internas principales protegidas;
- permisos iniciales por rol;
- administración de usuarios;
- login opcional de clientes por WhatsApp OTP.

Aunque la aplicación ya opera con `alentopizza.com` como dominio canónico, siguen pendientes endurecimientos como:

- recuperación de contraseña;
- auditoría;
- revocación inmediata de sesiones activas;
- pruebas de permisos por rol;
- revisión final de secretos/cookies en producción.

## Base de datos y despliegue

Producción no tiene baseline formal de Prisma Migrate.

El arranque vigente ejecuta `prisma db push` automáticamente antes de iniciar Next.js. Por eso cualquier cambio de schema debe revisarse **antes del redeploy**; no se debe añadir un segundo `db push` manual como paso rutinario.

No usar `prisma migrate deploy` hasta realizar baseline.

`db push` no ejecuta SQL personalizado existente únicamente dentro de migraciones. Evitar que lógica crítica dependa de triggers no instalados.

## Documentación relacionada

- `docs/CURRENT_STATE.md`
- `docs/AUTH_ROLES_AND_PUBLIC_APP.md`
- `docs/ORDER_DATA_INTEGRITY.md`
- `docs/ORDER_NUMBERING.md`
- `docs/PAYMENTS_AND_CASH.md`
- `docs/ORDERS.md`
- `docs/DEPLOYMENT.md`
- `docs/HANDOFF.md`

## Domicilios y rol Repartidor

El rol operativo vigente es `DRIVER`. `DISPATCH` permanece únicamente como valor legacy de compatibilidad.

La relación pedido–repartidor ya es explícita:

- `Order.driverId → User`;
- `Order.driverAssignedAt`;
- asignación a usuarios activos DRIVER/legacy DISPATCH;
- notificación por WhatsApp al asignar;
- enlace firmado de trabajo;
- `/repartidor/pedido/[token]`;
- verificación obligatoria de productos;
- transiciones `READY → OUT_FOR_DELIVERY → ARRIVED`.

El cliente dispone de `/seguimiento/[token]` con actualización automática.

Pendiente futuro:

- ubicación GPS en vivo del repartidor;
- almacenamiento/expiración de coordenadas;
- representación de la moto sobre el mapa;
- ETA dinámico;
- reglas de privacidad y frecuencia de actualización.

### Automatizaciones WhatsApp — contrato n8n (2026-12-08)
Ver docs/HANDOFF.md y docs/DEPLOYMENT.md (PR #23) como referencia vigente de los siete eventos, configuración, pruebas y corte. No hay integración directa Chatwoot ni dependencia de plantillas/versiones Meta o de consentimiento comercial interno en el despachador de eventos. La reseña conserva 60 minutos tras el cierre de la primera compra. Push PWA, OTP y campañas en borrador son independientes. Notifier legacy se conserva hasta retiro posterior autorizado. CI de la revisión pendiente; no desplegado.

**Actualización PR #23 (2026-12-08):** Alentó App programa y ejecuta internamente las reseñas de primera compra a los 60 minutos del cierre; n8n únicamente recibe el webhook. Ver contrato vigente en docs/HANDOFF.md y docs/DEPLOYMENT.md. No se requiere disparador periódico externo. CI de revisión pendiente, no desplegado.

### Integración independiente Chatwoot de consulta

Chatwoot (iframe, origen autorizado) → `/integraciones/chatwoot` → API de consulta autenticada → PostgreSQL y helpers de tarifas, segmentación y Google Maps. Sin dependencia del transporte n8n, sin mensajes ni escritura de datos.

### Contexto Chatwoot 1.1

AppShell excluye únicamente la página integrada. La API GET autenticada mantiene contrato previo y usa la misma selección/serialización para pedidos recientes, activos e históricos. Reutiliza reglas de dominio existentes. La consulta para el futuro agente será una etapa separada; sin acceso directo a PostgreSQL ni reutilizar clave de Dashboard App.

### Contrato aditivo de combos de ingredientes

`ComboPizzaRule.ingredientCount` y `ComboPizzaSizeOption.fixedComboPrice` determinan modalidad y precio. Catalogo vigente alimenta POS/web; `comboConfiguration.ts` comparte selección, precio y snapshot, `orderLineNormalizer.ts` reconstruye desde DB. `OrderItem.configuration` kind COMBO conserva forma anterior y añade ingredients/fixedComboPrice a pizza nueva; no representa ingredientes como especialidades. `orderPresentation.ts` normaliza lectura. La migración es aditiva y no modifica históricos.

### Distribución de ingredientes en combos

ComboPizzaSnapshot conserva ingredients para pizzas completas históricas y añade mode, firstHalfIngredients y secondHalfIngredients. comboConfiguration valida conteo por sección; normalizador reconstruye desde catálogo. ComboIngredientPicker comparte UI entre POS y web; Cocina reutiliza KitchenIngredientBlock. Sin nueva migración.

### Fuente de precio comercial de combos

comboConfiguration.ts comparte estimador y rango para catálogo/admin/ficha pública. basePrice del producto COMBO es derivado, no entrada de editor general. El normalizador server-side mantiene autoridad y snapshots. Constructor permite retirar relaciones inactivas antes de guardar; no modifica datos automáticamente.


### Presentación de compra guiada pública (2026-12-13)

`PublicPurchaseHeader`, `PublicPurchaseControls` y `publicPurchaseShellClass` son la capa UI compartida de `PublicProductConfigurator`, `CustomPizzaConfigurator` en modo cliente y `ComboIngredientPicker` en web. `publicPurchaseFlow.ts` construye pasos de combos desde opciones reales; `pizzaHalfPresentation.ts` define títulos de pasos de pizzas públicas manteniendo los de POS. No contienen fórmulas de negocio ni normalización persistida; usan builders/estimadores existentes. Los productos simples usan alta directa. No crear un segundo flujo de carrito ni tocar el contrato de pedido por ajustes de presentación. Ver MENU.md y UI_VISUAL_SYSTEM.md.


### Presentación de carrito público (2026-12-13)

PublicCartLine consume presentPublicCartConfiguration, una adaptación de presentación dentro de orderPresentation.ts basada en los presentadores compartidos de pizza y combo. Se añade flavorNames opcional al modelo de combo para separar las especialidades sin parsear texto. Se mantiene flavor histórico. Sin cambios de contratos persistidos; PublicCartItem y su almacenamiento, builders, precios, APIs, POS y checkout permanecen intactos. Ver MENU.md.


### Contador de ingredientes en carrito público (2026-12-13)

PresentedCartRow añade ingredientCount opcional, exclusivamente de presentación. El presentador compartido de combos permite solicitar metadatos de conteo de listas sin modificar su salida por defecto. PublicCartLine consume el número sin recalcular ni analizar texto. groupRows identifica grupos de combo sin depender de etiquetas comerciales. Ver MENU.md.


### Sistema integral de configuración cliente/POS (2026-12-13)

PublicPurchaseControls y PublicPurchaseHeader proporcionan tema oscuro guiado y tema claro operativo. OperatorPurchaseShell, OperatorPurchaseSection y PurchaseSelectionPanel son presentación compartida para StructuredPosPageV2 y la opción operatorLayout=compact de CustomPizzaConfigurator. PurchaseSelectionPanel es un panel fijo de operador sin details/summary. OperatorPurchaseSection se usa para todas las secciones del POS, en orden tamaño/borde/forma y opciones/notas; PublicPurchaseOptional conserva desplegables públicos. ComboIngredientPicker ofrece operator explícito, omite el gráfico de mitades solo en esa variante; busca/filtra por metadatos de ingredientes del catálogo existente y conserva comboIngredientSections. purchaseValidationError adapta errores de los builders a la disponibilidad de la acción, sin fórmulas nuevas. Se mantienen handlers, estimadores, builders, normalización, almacenamiento y contratos de pedido. OrderEditStructuredAdder mantiene layout por defecto, sin activar la variante compacta; no retirar CSS legacy ni StructuredPosPage sin inventario/autorización. Ver POS.md y UI_VISUAL_SYSTEM.md.


### Carrito integral cliente/POS (2026-12-13)

PublicCartLine admite tema light/dark y callbacks opcionales Editar/Eliminar; PosCartLine se limita a adaptar acciones, imagen, precio de línea y detalle simple. Se reutiliza presentPublicCartConfiguration sin cambios en su salida. StructuredPosPageV2 resuelve imágenes desde catálogo y habilita el manejador existente de edición PIZZA_CUSTOM cuando el producto está disponible. No modifica snapshots ni contratos de persistencia. CSS legacy queda intacto.


Corte 2026-12-13: PublicCartLine tiene densidad compacta específica del POS; no modifica tema público ni presentador. Ver UI_VISUAL_SYSTEM.md y CURRENT_STATE.md. CI #490 aprobado; no acredita versión productiva.


### Voz de Cocina (2026-12-13)

KitchenOrderAlerts mantiene Web Push y sonido local; Push solo refresca /cocina, el ingreso al tablero es fuente única de reproducción. kitchenSpeech consume snapshots y reutiliza orderPresentation; filtro de grupos preparables compartido con render. kitchenAudio encapsula cola serial, cancelación, timbre Web Audio y SpeechSynthesis local. Preferencias por navegador, no base de datos; sin llamadas a proveedor TTS ni n8n. No alterar workflow/estado comercial por avisos. Pagos por voz no implementados.


### Preferencias de voz operativa (2026-12-13)

kitchenSpeech construye mensaje con campos opcionales sobre snapshots preparables, kitchenAudio normaliza voz/tono/velocidad/timbre y conserva cola. KitchenOrderAlerts guarda ID de trabajador y preferencias en localStorage, consulta GET /api/cocina/staff (ADMIN/KITCHEN, proyección id/name y activos rol KITCHEN, no-store). No se cambian endpoints administrativos. Selección por dispositivo, no relación persistida ni acceso a nómina. No TTS externo, no cambios comerciales. Pagos fuera de alcance.


### Avisos de pagos — investigación 2026-12-13

Propuesta no implementada: ver PAYMENT_ALERTS_PROPOSAL.md. Captura n8n y aviso de voz separado de pagos financieros, sin escribir pedidos, Caja ni saldos. Pendiente validar muestras reales y aprobar diseño. No se modifica este módulo ni infraestructura en el corte.


### Pantalla cliente de Cocina (2026-12-14)

Ruta protegida ADMIN/KITCHEN `/cocina/pantalla`, sin AppShell operativo. Consulta mínima no-store de Order por modalidad y estado, reutiliza código comercial y ventana programada; no depende de mutaciones, alertas ni Push de Cocina. Refresco 5 s, imágenes independientes vía AppSetting `kitchen.customer_display`, escritura ADMIN con auditoría sin blobs. No amplía el contrato de `/api/orders`; no schema nuevo. Ver KITCHEN.md.


Corrección de publicidad (2026-12-14): ruta exacta `/api/cocina/pantalla/configuracion` excluida del matcher Node de Next para evitar carrera de body; autorización directa, Next-Action bloqueado, ID/noindex/no-store y validación acotada en handler. Resto del middleware intacto. Ver KITCHEN.md.


Publicidad original (2026-12-14): `KitchenDisplayImage` almacena bytes inmutables deduplicados por SHA-256; `kitchen.customer_display.v2` almacena referencias/orden/rotación y conserva fallback a clave histórica. API protegida existente añade POST binario y GET de archivo privado con ETag; TV decodifica y precarga original. Ver KITCHEN.md.


Imágenes públicas (2026-12-15): `PublicVisualImage` almacena originales privados y derivados WebP por SHA-256. `public.home.v2` guarda referencias con fallback histórico. `readPublicHomeSettings` unifica consumidores Home, Menú y Home 2; GET `/api/public-home` conserva contrato. ADMIN POST binario y PUT de cambios en `/api/public-home-admin`, excepción exacta de middleware con autorización directa. GET público solo derivados publicados, caché por hash. Ver CONFIGURATION.md.
