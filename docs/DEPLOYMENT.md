# Despliegue y Prisma

## Directiva Android vigente

Decisión vigente 2026-12-24, aprobada por el responsable: una sola APK Alentó Pizza, origen https://alentopizza.com, desarrollo Android nativo en main, misma interfaz web, sesión, roles, permisos y API. No duplicar negocio. Pro y Clientes como productos separados quedan descontinuados. PR #33 fusionado en 0960954; [Quality CI #557](https://github.com/deswebgroup/alento-app/actions/runs/51660375291) y [Android CI #11](https://github.com/deswebgroup/alento-app/actions/runs/51660375277) aprobados. APK 0.1.5-pilot, code 6, paquete com.alentopizza.mobile.customer.pilot; TWA actual, no GPS nativo integrado. Despliegue iniciado por responsable, no confirmado. Firma y prueba física pendientes. Restricciones web y subdominios antiguos aún presentes; retirar tras inventario, transición y validación. Rama móvil fusionada, eliminación manual pendiente (conector sin operación). Historial técnico en 11de9ef y PR #33; no seguir instrucciones históricas. No modificar producción sin autorización.

Punto canónico: [docs/MOBILE_CHECKLIST.md](https://github.com/deswebgroup/alento-app/blob/main/docs/MOBILE_CHECKLIST.md). Las entradas fechadas anteriores son historial, no instrucciones operativas; prevalece esta directiva. Mantener reglas de negocio y operación web sin cambios.

> **Vigencia 2026-12-08 (corrección posterior):** El responsable confirmó mediante captura el despliegue de 459e8aec y la eliminación de alento-notifier en EasyPanel (Quality CI #469 aprobado). Servicios visibles: alento-app, alento-db, n8n, n8n-db y n8n-runner. Notificaciones: Alentó App → n8n → Meta/WhatsApp; reseñas programadas internamente. Se conserva la Dashboard App de Chatwoot como integración independiente de consulta, con CHATWOOT_DASHBOARD_KEY; no reinstalar el notifier ni el antiguo código de envío Chatwoot. Los registros anteriores que indican retirar la Dashboard App quedan sustituidos. Ver HANDOFF.md y DEPLOYMENT.md.

Este proyecto se despliega en EasyPanel desde la rama `main` del repositorio `deswebgroup/alento-app`.

## Servicio

- Proyecto EasyPanel: `app_alento`.
- Aplicación: `alento-app`.
- Puerto interno: `3000`.
- URL pública canónica: `https://alentopizza.com/`.
- Base de datos: PostgreSQL `alento-db`.

## Flujo normal de despliegue

1. Hacer cambios en el repositorio.
2. Confirmar que `main` contiene el commit esperado.
3. En EasyPanel, usar Implementar / Redeploy.
4. El build instala dependencias/genera Prisma y ejecuta `npm run build`; el arranque usa `npm run start`.
5. Revisar los logs de build y runtime.
6. Validar el cambio en producción.

## Cambio de dirección Google 2026-09-23

`CustomerAddress` incorpora:

- `formattedAddress`;
- `placeId`;
- `latitude`;
- `longitude`.

Nota histórica: este cambio requería sincronizar Prisma. En el despliegue vigente esa sincronización ocurre automáticamente dentro de `npm run start`; revisar el impacto del schema antes de redeploy.

La lógica de aplicación utiliza una sola dirección operativa por cliente. Los registros múltiples históricos se depuran cuando el cliente actualiza/valida su dirección o genera un nuevo domicilio.

## ProductType PIZZA_CUSTOM — 2026-10-25

El producto **Arma Tu Pizza** introduce el valor `PIZZA_CUSTOM` en el enum Prisma `ProductType`.

Nota histórica: el cambio aditivo se desplegó en la etapa previa a Prisma Migrate. El arranque vigente usa `prisma migrate deploy`; no usar `db push` para incorporar enums.

Después del deploy validar:

1. que los logs de migración del despliegue correspondiente terminen correctamente;
2. abrir `/interno/menu`;
3. editar **Arma Tu Pizza**;
4. cambiar su tipo de **Pizza de sabor** a **Arma Tu Pizza**;
5. guardar el tipo; Arma Tu Pizza toma los precios directamente de los ingredientes;
6. verificar que las cuatro subcategorías base aparezcan en Ingredientes;
7. probar una pizza completa y una mitad y mitad tanto en POS como en `/menu`.

No actualizar el registro directamente por nombre en SQL como parte del deploy: la conversión del producto existente se realiza desde el administrador para que sea explícita y auditable a nivel operativo.

## IngredientGroup — 2026-10-25

El despliegue de `PIZZA_CUSTOM` incorporó el modelo `IngredientGroup` y `Product.ingredientGroupId`.

El backfill histórico vive en:

`scripts/backfill-ingredient-groups.js`

Su primera ejecución:

- creó Carnes y Embutidos;
- creó Verduras, Vegetales y Legumbres;
- creó Frutas;
- creó Otros;
- clasificó por nombre únicamente ingredientes sin grupo;
- registró `catalog.ingredientGroupsBackfilledV1` en `AppSetting`.

El backfill ya fue aplicado en producción y **ya no forma parte del comando normal de arranque**. Se conserva únicamente como herramienta histórica/manual.

La misma regla aplica a `scripts/backfill-driver-earnings.js`: no debe ejecutarse en cada reinicio del servicio.

## Prisma: baseline formal implementada

La base de producción nació antes de un historial formal de Prisma Migrate. El repositorio ya corrigió esa deuda en código mediante una baseline completa:

`prisma/migrations/20261026190500_baseline/migration.sql`

Las 23 migraciones previas se conservan como historial técnico en:

`prisma/legacy-migrations/`

La baseline fue generada desde una base vacía hacia el schema actual, aplicada sobre PostgreSQL 16 temporal y validada con cero drift. Quality CI ya usa `prisma migrate deploy` sobre una base efímera.

Producción ya validó y registró la baseline:

- drift check: **No difference detected**;
- `prisma migrate resolve --applied 20261026190500_baseline`: correcto;
- `prisma migrate status`: **Database schema is up to date!**;
- `prisma migrate deploy`: **No pending migrations to apply.**

El arranque oficial del repositorio es ahora:

```bash
prisma migrate deploy && next start -p 3000
```

`prisma db push` deja de ser el mecanismo normal de producción. Puede conservarse como utilidad manual de desarrollo/diagnóstico, pero no debe formar parte del start ni sustituir una migración versionada.

## AppSetting

La configuración operativa utiliza el modelo `AppSetting`. Su schema se mantiene mediante migraciones Prisma versionadas. La tabla almacena la configuración `pos_settings` en JSON.

## Migraciones futuras

La baseline ya está formalizada. A partir de ahora:

1. todo cambio de `prisma/schema.prisma` debe incluir una migración nueva en `prisma/migrations`;
2. Quality CI aplica todas las migraciones sobre PostgreSQL vacío y verifica cero drift;
3. producción ejecuta `prisma migrate deploy` durante el arranque;
4. no volver a introducir cambios de schema únicamente mediante `db push`.

## Diagnóstico rápido

### El build falla antes de arrancar

Revisar errores TypeScript/Next.js en `npm run build`.

### `number | null` al agregar productos simples al carrito

Durante el rediseño final del POS, `CatalogProduct.basePrice` sigue correctamente tipado como `number | null` porque algunos productos pueden no tener precio base directo.

Aunque `addSimpleProduct()` valida primero:

```ts
if (product.basePrice == null) return;
```

TypeScript no garantiza mantener ese narrowing dentro de un callback diferido como `setCart((current) => ...)` si dentro del callback se vuelve a acceder a `product.basePrice`.

El síntoma de build es similar a:

```text
Type 'number | null' is not assignable to type 'number'
```

La solución aprobada es capturar el valor validado antes del callback:

```ts
if (product.basePrice == null) return;
const unitPrice = product.basePrice;
```

y usar `unitPrice` al construir `CartItem`.

No resolver este caso relajando el tipo de `CartItem.unitPrice`; debe seguir siendo `number` para preservar integridad de cálculos y persistencia.

### Excepción temporal de lint del POS estructurado

Durante el refactor de integridad estructurada, `src/components/StructuredPosPage.tsx` contiene una aserción no nula posterior a una búsqueda opcional dentro del constructor de combos. ESLint 9 bloqueó el build con la regla `@typescript-eslint/no-non-null-asserted-optional-chain`.

Para recuperar el despliegue sin relajar el resto del proyecto, `eslint.config.mjs` contiene temporalmente una excepción limitada exclusivamente a:

- archivo: `src/components/StructuredPosPage.tsx`;
- regla: `@typescript-eslint/no-non-null-asserted-optional-chain`.

Esta excepción no debe ampliarse a otros archivos ni convertirse en una desactivación global. Debe retirarse cuando el constructor de combos reemplace esa aserción por validaciones explícitas de regla, tamaño, sabor y opción.

La seguridad de persistencia no depende de esta excepción: `POST /api/orders` vuelve a validar la configuración estructurada y recalcula precios contra PostgreSQL antes de crear la orden.

### El servicio construye pero se cae al arrancar

Revisar el comando `npm run start` y los logs de conexión a PostgreSQL.

### Prisma muestra P3005

Indica que se intentó aplicar migraciones a una base no vacía sin historial de baseline compatible. Detener el despliegue, respaldar, inspeccionar `_prisma_migrations` y comparar el schema con la baseline. Solo resolver/marcar baseline como aplicada si se ha comprobado equivalencia exacta y existe autorización; no usar `db push` ni `migrate reset` en producción.

### La UI de Configuración falla con tabla inexistente

Revisar primero los logs de `prisma migrate deploy` que ejecuta `npm run start` y el historial de migraciones. No sincronizar manualmente el schema sin diagnóstico, backup y autorización.


## Activación de autenticación (2026-09-20)

La primera versión de autenticación agrega tablas y enum nuevos.

El schema se sincroniza al arrancar mediante `npm run start`. Antes del redeploy revisar el cambio de Prisma y luego definir en EasyPanel:

```text
AUTH_SESSION_SECRET=<secreto aleatorio de al menos 32 caracteres>
AUTH_BOOTSTRAP_KEY=<clave temporal fuerte para crear el primer ADMIN>
```

Para login de clientes por WhatsApp, el código vigente delega la entrega del OTP al escenario externo de Make:

```text
MAKE_WHATSAPP_OTP_WEBHOOK_URL=...
```

La configuración Meta/WhatsApp que exista detrás de Make pertenece a la infraestructura externa de Alentó y no se guarda en este repositorio.

Para sincronizar clientes nuevos hacia Make / Google Contacts:

```text
CUSTOMER_CREATED_WEBHOOK_URL=<webhook privado de Make>
```

El webhook real debe configurarse en EasyPanel y nunca guardarse en Git.

Para automatizaciones WhatsApp mediante n8n:

```text
N8N_WEBHOOK_SECRET=<secreto aleatorio de al menos 32 caracteres>
N8N_ALLOWED_ORIGIN=<origen HTTPS autorizado, opcional>
```

El origen predeterminado está definido en src/lib/n8nOrderNotification.ts. Configurar siete URL desde /notificaciones y el mismo secreto en n8n. No configurar las antiguas variables de notifier/Chatwoot ni las del piloto N8N_ORDER_CREATED_*. OTP y sincronización de clientes conservan sus webhooks independientes.

Estas integraciones están delimitadas en `docs/ALENTO_EXCLUSIVE_MODULES.md`.

Orden recomendado de activación:

1. revisar el diff de `prisma/schema.prisma`;
2. configurar `AUTH_SESSION_SECRET` y `AUTH_BOOTSTRAP_KEY` si la instalación aún no los tiene;
3. desplegar/redeploy — `npm run start` ejecutará la sincronización de Prisma;
4. revisar logs de arranque;
5. abrir `/login`;
6. en una instalación nueva, usar `Configurar primer administrador`;
7. crear colaboradores desde `/usuarios`;
8. cuando WhatsApp esté listo, configurar sus variables y probar el login de cliente desde `/login`.

Después de crear el primer ADMIN, `/setup/admin` deja de aceptar creación porque el backend exige `User.count() === 0`.

### Generación de secretos

No guardar secretos reales en Git.

Usar valores aleatorios largos. Por ejemplo, desde una terminal segura puede utilizarse un generador criptográfico del sistema.

### Desarrollo sin WhatsApp

Solo fuera de producción:

```text
WHATSAPP_DEV_LOG_OTP=1
```

Esto escribe el OTP en logs para pruebas.

Nunca habilitarlo en producción.


## Hardening previo a producción estable

`docs/PRODUCTION_READINESS.md` es el baseline histórico de salida. Para el estado vigente consultar `docs/CURRENT_STATE.md` y `docs/FEATURE_INVENTORY.md`.

### Estrategia de schema vigente

El arranque usa:

```bash
prisma migrate deploy && next start -p 3000
```

La baseline está aplicada en producción y el historial activo parte de `20261026190500_baseline`.

### Health check

EasyPanel puede usar:

`GET /api/health`

como comprobación de disponibilidad.

Desde el hardening #9 devuelve además:

- request ID;
- uptime;
- latencia total;
- estado y latencia de PostgreSQL;
- HTTP 503 si la base no responde.

La ruta no expone secretos ni topología interna.

La vista ADMIN completa vive en:

`/salud-sistema`

Documento canónico: `docs/OBSERVABILITY.md`.

### Instalación reproducible de dependencias

El repositorio versiona `package-lock.json` (lockfile v3).

Para instalaciones limpias y builds productivos usar:

```bash
npm ci
```

`npm ci` instala exactamente las versiones registradas en el lockfile y falla si `package.json` y `package-lock.json` quedan desalineados.

Reglas:

- no borrar `package-lock.json` durante un refactor;
- no regenerarlo sin revisar el diff;
- cualquier cambio de dependencias debe versionar `package.json` y `package-lock.json` juntos;
- no usar `npm install` como rutina de despliegue;
- el lockfile vigente fue validado desde un runner limpio con Node 22 y npm 10, incluyendo `postinstall -> prisma generate`.

### Validación automatizada antes de despliegues

El repositorio dispone de `.github/workflows/quality-ci.yml`.

Se ejecuta automáticamente en cada push a `main`, en pull requests y también permite ejecución manual.

El job usa Node 22 y crea PostgreSQL 16 efímero. Nunca debe usar `DATABASE_URL` de producción.

Secuencia vigente:

```text
npm ci
npx prisma validate
npx prisma migrate deploy            # solo sobre DB efímera del runner
npx prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --exit-code
npm run lint
npm run typecheck
npm test
npm run build
```

Un fallo en cualquiera de estos pasos deja el workflow rojo.

La suite automatizada actual usa Vitest y contiene 54 pruebas en 11 archivos, incluidas pruebas persistentes de auditoría y observabilidad. No necesita credenciales productivas ni servicios externos.

Las pruebas E2E de navegador siguen pendientes y deben agregarse como una fase futura separada.

### Integraciones opcionales

Chatwoot, notifier/Meta y la preparación de masa no son prerrequisitos del núcleo genérico. Ver `docs/ALENTO_EXCLUSIVE_MODULES.md`.

## Imágenes persistentes de producto

El catálogo puede guardar imágenes oficiales en PostgreSQL mediante el modelo `ProductImage`.

Características:

- no requiere volumen local del contenedor;
- no depende de Glide ni de una URL externa una vez cargada;
- los binarios sobreviven redeploys porque viven en la base de datos;
- `sharp` normaliza cada carga a WebP, máximo 1600 × 1600 y calidad 84 antes de persistir;
- el endpoint público `/api/product-images/[id]` sirve la imagen con cache inmutable;
- la escritura/eliminación exige sesión ADMIN dentro de la propia ruta;
- la creación de la tabla es aditiva, pero como el arranque ejecuta `prisma migrate deploy`, revisar el diff de schema antes del primer redeploy que incluya esta función.

Este almacenamiento es apropiado para el catálogo actual de Alentó. Si el volumen de imágenes creciera de forma significativa, evaluar object storage dedicado sin cambiar la semántica de `Product.imageUrl`.



## Cupones por canal — 2026-10-26

El modelo `Coupon` incorpora campos aditivos:

- `visibleInPos Boolean @default(true)`;
- `visibleInCart Boolean @default(false)`.

El siguiente redeploy que contenga este schema puede añadirlos mediante una migración Prisma versionada.

La elección de defaults es deliberada:

- cupones existentes siguen disponibles en POS;
- ningún cupón histórico se publica automáticamente en la app del cliente.

No ejecutar scripts de migración manuales para estos campos salvo diagnóstico explícito.

Documento funcional: `docs/COUPONS.md`.

## Diagnóstico de logs de arranque

Durante un redeploy puede aparecer un `SIGTERM` correspondiente al proceso anterior que EasyPanel está deteniendo. Si a continuación Next.js inicia y muestra `Ready`, ese `SIGTERM` por sí solo no indica una caída permanente.

La advertencia Node `DEP0169` sobre `url.parse()` proviene actualmente de una dependencia; no se ha encontrado uso directo de `url.parse()` en el código de Alentó. Tratarla como advertencia deprecada mientras el servidor continúe iniciando correctamente, y revisar dependencias cuando corresponda.


## Migración de Observabilidad — 2026-10-27

El hardening #9 añade el modelo:

`OperationalIncident`

Migración versionada:

`20261028001500_observability_operational_incidents`

El redeploy normal debe aplicarla automáticamente mediante:

```bash
prisma migrate deploy && next start -p 3000
```

No ejecutar `db push` manual para este cambio.

Después del primer deploy validar:

1. migración aplicada correctamente;
2. Next.js `Ready`;
3. `GET /api/health` responde `status: ok`;
4. entrar como ADMIN a `/salud-sistema`;
5. generar una alerta de prueba;
6. verla activa;
7. marcarla resuelta.

No se requieren variables de entorno nuevas para Observabilidad.

Las integraciones existentes se detectan usando sus variables actuales; no se imprimen secretos.

## Infraestructura oficial — 2026-11-29

Proyecto `app_alento`, servicios `alento-app`, `alento-db` (PostgreSQL 18) y `alento-notifier`. Repo y rama oficiales sin cambios. App: raíz del repo, Nixpacks, Node 22, comandos `npm ci`, `npm run build`, `npm run start`; puerto interno 3000. Notifier: ruta `/services/notifier`, inicio `npm start`, red privada HTTP puerto 3000. TLS termina en EasyPanel/Traefik; dominio público principal `https://alentopizza.com`. Chatwoot y Make permanecen externos. CI sigue validando PostgreSQL 16 efímero; cobertura CI en 18 es una mejora a evaluar, no se modifica aquí. Mantener secretos fuera de Git y backups remotos según `docs/BACKUPS_AND_RECOVERY.md`. Ver registro de migración para pruebas realizadas y pendientes.

## Autorización contextual Push — 2026-11-29

Consentimiento comercial separado de avisos operativos; autorización desde seguimiento firmado y confirmación, control en perfil, exclusión de dispositivos staff en campañas, origen y métricas por dispositivo, deduplicación de hitos de pedido. Migración aditiva `20261129230000_order_push_consent`; realizar backup previo, verificar CI y `prisma migrate deploy` durante el arranque. Se conservan suscripciones y claves VAPID; no se presumen permisos comerciales antiguos. Ver `docs/PUSH_NOTIFICATIONS.md`. Validación productiva pendiente.

## Migración de valoración de inventario — 2026-12-01
`20261202010000_inventory_cost_basis` crea una tabla aditiva de bases de costo, sin backfill ni modificaciones de existencias, compras, pagos o pedidos. Realizar backup verificado, confirmar Quality CI y desplegar manualmente alento-app; `npm run start` ejecuta `prisma migrate deploy`. No ejecutar db push ni asignar costos en masa. Validar /api/health y ficha de Inventario. Sin variables nuevas.

## Migración de producción de inventario
`20261202020000_inventory_production` agrega tablas de recetas/lotes, relación y campos de costo de movimientos, y modo de planificación de masa (default COUNTS). No importa ni modifica cantidades históricas. Debe seguir a `20261202010000_inventory_cost_basis`. Backup verificado, Quality CI y `prisma migrate deploy` en arranque de alento-app; validar /api/health y producción en entorno de prueba antes de operar. Sin variables nuevas.

## Migración de equivalencias de inventario
`20261202030000_inventory_unit_equivalence` agrega `InventoryItem.gramsPerLiter` nullable y restricción de validez; no convierte ni altera unidades o saldos existentes. Backup previo y Quality CI; arranque aplica `prisma migrate deploy`. Validar selección de aceites y edición administrativa sin movimientos. Sin variables nuevas.

## Recetas comerciales de pizza (2026-12-02)
Configuración ADMIN en Inventario > Recetas y costos > Especialidades: bases por tamaño, especialidades, adicionales y bordes, avance por tamaño, selector de insumos, cantidades en unidad base, condición por canal y etapa producción/empaque. Usa IDs del catálogo. Las masas se vinculan por diámetros oficiales 20/27/36/41 CM a las salidas de DOUGH; se requiere 1 masa correcta para confirmar la base. No se inventan cantidades. Queso, salsa y empaques se seleccionan manualmente. Especialidad hereda base y agrega ingredientes o sustituye cantidades heredadas (0 excluye), sin sustituir masa. Adicional y borde registran consumos incrementales, incluso cero con confirmación explícita. Cambiar base vuelve a borrador las especialidades confirmadas. Guardar y confirmar son exclusivamente administrativos.
GET/POST /api/inventario/recetas-pizza: SAVE y ESTIMATE. Control de revisión y bloqueos, unidad/categoría protegidas por vínculo, auditoría, costo promedio vigente por canal calculado en servidor. Costo pendiente si faltan datos. No modifica saldos, movimientos, pedidos, precios ni Caja. No activa descuentos ni reservas. Bebidas conservan comportamiento vigente. Mitades, combos, Arma Tu Pizza, consumo real por estado, mermas y costos históricos requieren fase posterior aprobada. Migración aditiva 20261202040000_inventory_pizza_recipes, sin backfill ni variables nuevas. Validar lint, typecheck, test, build, migración, permisos, concurrencia, condiciones, costos y responsive antes de desplegar. Ver docs/INVENTORY.md.

## Recetas comerciales unificadas y acompañantes
- Recetas comerciales reemplaza el nombre Especialidades; editor de insumos/cantidad/unidad y costo único, sin selector de canal ni etapa. Todas las líneas nuevas tienen condición ALL y etapa derivada en servidor por categoría Empaques/Producción. Las unidades provienen de inventario. No cambia el consumo de bebidas.
- SIDE identifica una porción de producto STANDARD activo de Antojos mediante productId, sizeId=0; sin herencia de base de pizza. Admite masas elaboradas en su unidad entera o insumos de preparación ya existentes; no presupone cantidades ni fracciona bolas. Palitos con queso y Canelones se obtienen del catálogo, sin duplicarlos. Si existen variantes activas se bloquea su guardado hasta definir recetas por variante. Una receta SIDE confirmada requiere al menos un insumo. No crea referencias ni modifica catálogo.
- Las condiciones antiguas se conservan almacenadas hasta aceptar explícitamente la unificación en el editor. Se muestra qué líneas requieren revisión, no se presentan como confirmadas, y se bloquea la confirmación de especialidades cuya base requiera revisión. Al guardar una base se invalidan sus especialidades como antes. El estimado unifica cantidades para todos los canales pero no ofrece total definitivo si quedan condiciones antiguas por revisar. Sin backfill de recetas. Migración 20261202050000_inventory_side_recipes solo amplía restricciones CHECK de identidad/tipo; no reescribe registros.
- Configuración administrativa sin reservas, descuentos de stock, cambios de pedidos, precios o Caja. Verificar Quality CI del commit exacto, incluyendo migración, lint, TypeScript, tests y build, antes de EasyPanel. Pruebas de identidad SIDE, unidades, masas y condiciones históricas añadidas.

### Anulación auditada de movimientos manuales
ADMIN puede anular desde la ficha el último PURCHASE, OUT o COUNT manual del día Colombia, dentro de la sesión abierta, sin saldo negativo resultante, sin valoración posterior ni dependencias. Excluye ventas, reintegros, activación y lotes. POST trace action VOID requiere confirmación y motivo. Transacción bloquea referencia, compra y sesión de Caja; conserva original con voidedAt y crea MANUAL_REVERSAL enlazada por reversalOfId, restaura saldo y costo anterior usando el mismo motor (productionRestoreCost es el campo de restauración exacta también para anulación manual). Compra original permanece para historial; se excluye de totales activos y pendientes, se bloquea PAY. Si la salida vinculada es INVENTORY_PURCHASE y del día/sesión vigente, se desvincula y elimina únicamente ese gasto con auditoría before; si es MANUAL histórico, solo se desvincula y conserva el gasto. No constituye devolución física. Se conserva información de pago anterior y auditoría de original/reversión/valoración. Migración aditiva 20261203010000_inventory_movement_void; verificar CI, cierre concurrente, reintentos, permisos, compras crédito/contado/históricas y costo antes de desplegar. No se ejecutan anulaciones en producción por el despliegue.

### Piloto n8n directo a Meta — Pedido recibido (2026-12-07)
Solo order.created (POS, web y reenvío autorizado) puede usar n8n; por defecto continúa notifier/Chatwoot. Variables de alento-app: N8N_ORDER_CREATED_ENABLED=true, N8N_ORDER_CREATED_WEBHOOK_URL (URL de producción /webhook/), N8N_WEBHOOK_SECRET (mínimo 32 caracteres, Header Auth x-alento-n8n-secret en n8n). Configurar y probar flujo antes de activar; no fallback automático ante errores/timeouts para evitar duplicación. Reutiliza activación, plantilla, imagen administrada, token de seguimiento y fecha real de creación. Payload JSON: event,eventId,orderId,orderCode,customerName,phone (+indicativo),phoneDigits,createdAt,dateBogota,total,fulfillmentType,templateName,language,category,imageUrl,trackingUrl,trackingPath,trackingToken,manualResend. Contrato histórico del piloto, sustituido por la confirmación de n8n {ok:true} con messageId opcional; no equivale a entrega. eventId estable para automatización, distinto por reenvío manual intencional; deduplicación persistente y estados de entrega aún no implementados, no activar reintentos automáticos a ciegas. Reenvío directo no busca conversación Chatwoot, mantiene permisos y cliente asociado de la ruta existente. Otros eventos, polling de reseñas y notifier intactos. No se cambia UI ni DB. Reversión: desactivar flag tras revisar envíos en curso. No se han configurado variables ni enviado mensajes reales. Pruebas añadidas, CI pendiente.

### Automatizaciones WhatsApp n8n exclusivas — 2026-12-08
Rama feat/n8n-whatsapp-automations. Siete webhooks por configuración AppSetting existente; los registros legacy conservan imágenes pero requieren guardar URL y activar explícitamente tras despliegue. Sin fallback Chatwoot. N8N_WEBHOOK_SECRET (mínimo 32), opcional N8N_ALLOWED_ORIGIN (por defecto https://app-alento-n8n.ofjkyi.easypanel.host); HTTPS /webhook/ sin redirecciones. Variables piloto N8N_ORDER_CREATED_ENABLED y N8N_ORDER_CREATED_WEBHOOK_URL quedan obsoletas. n8n administra nombres, idioma, botones y variables. Prueba ADMIN con teléfono autorizado, datos ficticios, enlaces deliberadamente inválidos; aceptación no equivale a entrega. Registro persistente AppSetting por evento y último intento; sin reintentos ambiguos, conservar imágenes anteriores para entregas tardías. Google review: 60 minutos, primera compra, estado COMPLETED, cola existente sin restablecer trabajos, sin reintentos ambiguos. El programador interno de Alentó consulta la cola cada minuto; no necesita Schedule Trigger de n8n ni endpoint externo. La propuesta inicial de bloqueo interno queda revocada: Alentó solo dispara webhooks y la gestión del envío reside en n8n; Push no interviene. No se cambian campañas o Push, ni infraestructura ni pedidos reales. Pendientes aprobación V3, pruebas integrales de siete plantillas, CI y revisión de PR. No fusionar ni desplegar sin autorización.

### Contrato vigente: automatizaciones por eventos n8n — 2026-12-08
Esta sección sustituye los pilotos y propuestas anteriores de automatizaciones por Chatwoot/notifier. Alentó App emite eventos HTTP POST autenticados a n8n; n8n administra las plantillas, su versión, idioma, parámetros, botones y la comunicación con WhatsApp/Meta. No se consulta consentimiento comercial interno, categoría de plantilla, conversación ni contacto Chatwoot al disparar un webhook. Las reglas aplicables al envío de mensajes se gestionan en el proveedor externo; no se mezclan con permisos de Push PWA. Cambiar V2 por V3 en n8n no requiere código, despliegue ni cambiar nombres en Alentó. El transporte no depende de un wamid: espera HTTP 2xx con JSON {ok:true}; messageId es opcional, informativo. Confirmación de webhook no equivale a entrega. Sin proveedor alternativo ni reintentos ciegos.
 
| Evento | Ruta de producción (sugerida, editable por ADMIN) | Destinatario / regla |
|---|---|---|
| order.created | /webhook/alento-nuevo-pedido | Cliente; POS y web |
| order.status.READY | /webhook/alento-pedido-listo | Cliente; recoger/local |
| order.driver_assigned | /webhook/alento-orden-asignada | Repartidor; asignación desde administración y autoasignación ganadora |
| order.status.OUT_FOR_DELIVERY | /webhook/alento-pedido-en-camino | Cliente; domicilio |
| order.status.ARRIVED | /webhook/alento-pedido-ha-llegado | Cliente; domicilio |
| order.status.COMPLETED | /webhook/alento-pedido-finalizado | Cliente; todas las modalidades al cierre |
| order.review | /webhook/alento-resena-google | Cliente; primera compra finalizada, a partir de 60 min |
 
Los eventos incluyen event, eventId, orderId, orderCode, phone, phoneDigits, fecha, modalidad, total y los datos necesarios de nombre, imagen administrada y ruta firmada de cliente/repartidor. Estados incluyen status/previousStatus. No enviar credenciales Meta. READY domicilio y DELIVERED no generan eventos adicionales en el alcance de siete flujos; COMPLETED es el cierre. La deduplicación persistente conserva aceptación/incierto, y el fallo no invalida el cambio operativo. No se regeneran reseñas ya programadas por un segundo cierre. El botón de prueba usa datos ficticios, teléfono propio/autorizado y enlaces deliberadamente no válidos, sin crear pedido.
 
Configuración: /notificaciones > Automatizaciones WhatsApp, ADMIN, URL HTTPS del origen n8n autorizado, imagen si aplica, activar/desactivar, probar y ver último intento. El cambio de proveedor conserva imágenes y requiere guardar URL/activar explícitamente por evento; no activa producción automáticamente. El estado de publicación de n8n es independiente del switch Alentó. N8N_WEBHOOK_SECRET se mantiene únicamente en servidor; N8N_ALLOWED_ORIGIN opcional. Las variables piloto N8N_ORDER_CREATED_* y CHATWOOT_DASHBOARD_KEY/NOTIFIER_WEBHOOK_URL ya no se usan en la aplicación para automatizaciones. Se retiraron la página, API, componente y helper de Chatwoot; el código y servicio legacy services/notifier no se eliminan todavía (retiro separado después del corte). El servidor Node de Alentó ejecuta la cola de reseñas cada minuto; se retiró el endpoint externo y no se configura ningún disparador periódico en n8n. Revisa jobs históricos pendientes, prueba 60 min y evita ejecución doble. No eliminar el servicio ni cambiar EasyPanel hasta validar el reemplazo. Los webhooks independientes de OTP de clientes y Google Contacts no son parte de estas siete plantillas; Push PWA y campañas en borrador conservan su comportamiento.
 
PR #23, rama feat/n8n-whatsapp-automations, cambios funcionales 7c03bc6 y c9798a9 (base ab8a1a0; primer commit e10c3fa, Quality CI #458 aprobado antes de estos cambios). Pruebas añadidas con mocks de los siete eventos, estados/modalidades, datos de repartidor, reseña, inactividad y fallo; nueva CI pendiente de verificar. Validar los flujos reales y V3 exclusivamente en n8n antes de activar; no se han realizado envíos reales, fusiones, despliegues ni cambios de infraestructura desde esta rama.

### Reseñas: programador interno de Alentó — 2026-12-08
Corrección PR #23 (commit f0e154f): Quality CI #461 aprobó Prisma, migraciones, lint y TypeScript; falló una prueba por simulación de observabilidad restaurada a undefined, se corrigió reconfigurando el mock en beforeEach sin eliminar pruebas. El cierre COMPLETED de una primera compra válida crea un NotificationJob único con runAt = updatedAt del cierre + 60 minutos. El servidor Node de Alentó inicia reviewScheduler desde instrumentation.register en producción (no durante build ni desarrollo), consulta cada minuto la cola PostgreSQL y llama directamente al webhook de reseñas cuando vence. No depende de tráfico de usuarios, del servicio notifier ni de un Schedule Trigger/Wait en n8n. Una sola ejecución local simultánea; reclamo atómico en PostgreSQL entre réplicas; los registros sobreviven a reinicios. Se revalida pedido finalizado, primera compra, teléfono y automatización activa; si el cliente ya tiene otra compra se omite. No se reintenta un resultado incierto. Se preservan los trabajos pendientes mientras no exista URL configurada o secreto n8n; una vez configurada la URL, el switch desactivado omite los trabajos vencidos. Revisar trabajos históricos antes de activar: no se crea retroactivamente una cola de pedidos anteriores. El endpoint externo /api/internal/notification-jobs/run se retira; no crear un octavo flujo n8n. El antiguo servicio notifier ya no puede iniciar el procesador por HTTP; su eliminación física se hará por separado con autorización. Se mantiene Push PWA, OTP y demás integraciones independientes. Requiere servidor Node persistente (actual next start de EasyPanel), N8N_WEBHOOK_SECRET existente y webhook de reseña guardado. Pruebas unitarias nuevas: vencimiento, reclamo único, compra recurrente, pedido no finalizado, desactivación, fallo y ciclo sin configuración. Verificar CI nueva y prueba real de primera compra después de 60 minutos con servicio desplegado; sin pruebas productivas, fusión ni despliegue realizados.

### Retirada del notifier legacy — 2026-12-08

Ver HANDOFF.md para autorización, corte, pruebas y reversión. No desplegar el servicio legacy desde nuevo main. Alento-app mantiene arranque normal, sin migraciones nuevas. No eliminar servicio hasta validar entrega de siete eventos, reseña y ausencia de otros consumidores.

### Dashboard App de Chatwoot — consulta independiente (2026-12-08)

Conservar `CHATWOOT_DASHBOARD_KEY` únicamente en entorno de alento-app y configuración privada de la Dashboard App. URL de página `/integraciones/chatwoot?key=<clave>`; API GET `/api/integrations/chatwoot/customer?phone=<teléfono>` con header `x-alento-chatwoot-key`. No publicar valores reales. Sin clave de servidor: 503; clave incorrecta/ausente: 401; teléfono vacío: 400; cliente inexistente: 404. La consulta autorizada devuelve contexto comercial, Club, ubicación y pedidos. No se restaura `services/notifier/` ni `src/lib/chatwoot.ts`. Eliminar instrucciones previas que recomiendan retirar esta Dashboard App: el responsable confirmó que la utiliza. No hay migraciones. El usuario reporta haber agregado una nueva clave en EasyPanel; falta validar el iframe tras despliegue.

### Ficha Chatwoot compacta — 2026-12-08

No hay nuevas variables ni migraciones. Conserva CHATWOOT_DASHBOARD_KEY y URL privada de iframe. Desplegar alento-app cuando CI verde, validar cambio de conversación, mapa, notas, pedidos activos e historial en escritorio/móvil. Ver HANDOFF.md; no modificar n8n.

### Combos de ingredientes — migración 20261212000000_combo_ingredients

Sin variables nuevas. Arranque existente `prisma migrate deploy && next start -p 3000`. Revisar backup PostgreSQL reciente y recuperable, Quality CI del commit exacto (incluye migraciones en DB efímera), desplegar manualmente solo alento-app, verificar migración y logs de arranque; no tocar DB/n8n directamente. No desplegar con CI fallido. Reversión antes de comercializar: código anterior conserva columnas aditivas. Después de vender combos nuevos, preservar lectores de ingredientes y coordinar desactivación/rollback compatible; no eliminar columnas ni datos. Ver HANDOFF.md.


### Corte de despliegue 2026-12-13 — compra y POS

Último código funcional verificado d2c5008 (Quality CI #490 aprobado). Consolidación documental posterior sin nuevas migraciones, variables ni infraestructura. Verificar SHA exacto y CI de main antes de desplegar manualmente alento-app; si se parte de versión anterior a migración de combos, verificar backup y aplicación de 20261212000000_combo_ingredients mediante arranque vigente. No se confirma SHA desplegado en EasyPanel; consultar CURRENT_STATE.md y HANDOFF.md para checklist, riesgos y reversión. No reinstalar notifier retirado ni alterar n8n/DB por ajustes visuales.


Publicidad Full HD (2026-12-14): Quality CI añade regresión HTTP real tras build, solo DB efímera CI. No nuevas variables/migraciones. Validar CI exacto, backup reciente, desplegar solo alento-app y probar guardado/TV; ver KITCHEN.md para rollback compatible con tamaño de imágenes.


Publicidad original (2026-12-14): migración aditiva `20261214000000_kitchen_display_original_images`. Verificar backup remoto recuperable, espacio y CI exacto incl. migración y smoke HTTP original, desplegar únicamente alento-app; prisma migrate deploy al arrancar. Rollback código conserva tabla y v2; anterior muestra promociones históricas. No eliminar columnas/tabla ni restaurar sobre producción. Ver KITCHEN.md.


Imágenes públicas (2026-12-15): migración aditiva `20261215000000_public_visual_original_images`, sin variables nuevas. Verificar backup, espacio libre/RAM, CI exacto incl. pruebas HTTP, arranque `prisma migrate deploy`, desplegar solo alento-app. Probar guardado de originales y experiencia pública. Rollback de código conserva tabla y configuración v2; anterior utiliza clave histórica. No borrar datos. Ver CONFIGURATION.md.
