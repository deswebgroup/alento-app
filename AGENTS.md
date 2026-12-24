# AGENTS.md — Reglas obligatorias de desarrollo de Alentó App

## Directiva Android vigente

Decisión vigente 2026-12-24, aprobada por el responsable: una sola APK Alentó Pizza, origen https://alentopizza.com, desarrollo Android nativo en main, misma interfaz web, sesión, roles, permisos y API. No duplicar negocio. Pro y Clientes como productos separados quedan descontinuados. PR #33 fusionado en 0960954; [Quality CI #557](https://github.com/deswebgroup/alento-app/actions/runs/51660375291) y [Android CI #11](https://github.com/deswebgroup/alento-app/actions/runs/51660375277) aprobados. APK 0.1.5-pilot, code 6, paquete com.alentopizza.mobile.customer.pilot; TWA actual, no GPS nativo integrado. Despliegue iniciado por responsable, no confirmado. Firma y prueba física pendientes. Restricciones web y subdominios antiguos aún presentes; retirar tras inventario, transición y validación. Rama móvil fusionada, eliminación manual pendiente (conector sin operación). Historial técnico en 11de9ef y PR #33; no seguir instrucciones históricas. No modificar producción sin autorización.

Punto canónico: [docs/MOBILE_CHECKLIST.md](https://github.com/deswebgroup/alento-app/blob/main/docs/MOBILE_CHECKLIST.md). Las entradas fechadas anteriores son historial, no instrucciones operativas; prevalece esta directiva. Mantener reglas de negocio y operación web sin cambios.

> Continuidad: verificar SHA de main y CI reales, leer [estado vigente](docs/CURRENT_STATE.md) y [handoff](docs/HANDOFF.md). Las notas históricas de CI pendiente no sustituyen resultados posteriores. Reutilizar configuración y carrito integral cliente/POS; no crear modales, tarjetas o motores comerciales paralelos. Propuesta visual y autorización previa para nuevos cambios. Distinguir publicación, CI, despliegue y validación real.

Alentó App está en producción. Estas reglas aplican a cualquier implementación, corrección o refactorización dentro del repositorio.

## 1. Reutilizar antes de crear

Antes de crear un componente, helper, endpoint, parser, validador, flujo de estado o regla de negocio nueva:

1. buscar primero en el repositorio si ya existe una implementación equivalente o parcialmente reutilizable;
2. identificar cuál es la fuente de verdad actual;
3. extender o reutilizar esa fuente cuando sea técnicamente compatible;
4. evitar crear un segundo flujo que resuelva la misma acción desde otra pantalla;
5. si realmente se necesita una implementación distinta, documentar por qué no puede reutilizarse la existente.

La regla es:

> Misma acción o regla de negocio = misma fuente de verdad.  
> Distinta pantalla = puede cambiar la presentación, permisos o contexto, pero no debe duplicar la regla.

No copiar lógica de una pantalla a otra para "adaptarla". Extraerla o consumir la implementación compartida.

## 2. Producción: preservar comportamiento existente

El sistema está en operación real. Cada ajuste debe priorizar continuidad y compatibilidad.

- No hacer refactorizaciones masivas si una corrección incremental resuelve el problema.
- No cambiar contratos de API, semántica de datos o estados sin revisar todos sus consumidores.
- No eliminar código legacy hasta confirmar que ninguna ruta activa lo usa.
- Mantener compatibilidad con datos históricos guardados antes del cambio.
- Cuando evolucione una estructura persistida, los lectores deben soportar tanto la forma anterior como la nueva mientras existan registros históricos.
- La validación server-side sigue siendo la autoridad para precios, cobertura, pedidos, pagos y configuración estructurada.
- No confiar únicamente en una validación o cálculo de UI.
- Antes de modificar un flujo crítico, revisar las rutas activas que lo consumen y su efecto en POS, Pedidos, Cocina, Caja, Repartidor y experiencia pública según corresponda.
- Preferir cambios pequeños, verificables y reversibles.

## 3. Fuentes compartidas vigentes

Antes de implementar algo relacionado con estos temas, revisar primero estas fuentes:
- Caja: el movimiento vivo de la sesión (ventas cobradas, otros ingresos, salidas, préstamos y abonos) debe reutilizar `/api/caja/summary`. `CashRegisterControl` administra apertura/cierre y snapshots; no debe mantener una segunda copia independiente del movimiento vivo.

- Cobertura y tarifa de domicilio: `src/lib/deliveryPricing.ts`.
- Distancias/rutas auxiliares: librerías de delivery existentes en `src/lib`.
- Editor de ubicación de cliente interno: `src/components/CustomerAddressEditor.tsx`.
- Editor de datos personales de cliente interno: `src/components/CustomerPersonalEditor.tsx`.
- Construcción, validación y precio de pizzas: `src/lib/pizzaConfiguration.ts`.
- Construcción, validación y precio de combos: `src/lib/comboConfiguration.ts`.
- Presentación de configuraciones de pedidos: `src/lib/orderPresentation.ts`.
- Normalización/validación server-side de líneas: usar el normalizador de órdenes existente antes de crear validación paralela.
- Flujo y etiquetas de estados: `src/lib/orderWorkflow.ts`.
- Selector operativo de estados: `src/components/OrderStatusSelector.tsx`.
- Tokens de seguimiento: `src/lib/orderTracking.ts`.
- Web Push del personal: `src/lib/driverPush.ts` como motor server-side compartido y `src/lib/webPushClient.ts` como cliente compartido.
- Alertas de nuevos pedidos en Cocina: `src/lib/kitchenPush.ts` + `src/components/KitchenOrderAlerts.tsx`.
- Campañas manuales PWA: `src/lib/pushCampaigns.ts` + `src/components/PushCampaignManager.tsx` + `/api/push-campaigns`.
- Repartidor oficial: PWA en `/repartidor`; ubicación vía `navigator.geolocation.watchPosition()` y `/api/repartidor/location`. GPS nativo autorizado como capacidad del mismo flujo, sin duplicar reglas ni API; mantener GPS web.
- Arquitectura canónica de notificaciones Push: `docs/PUSH_NOTIFICATIONS.md`.
- Observabilidad de producción: `src/lib/observability.ts` + `src/instrumentation.ts` + `/api/health` + `/salud-sistema`. Documento canónico: `docs/OBSERVABILITY.md`.
- Errores frontend: `src/lib/clientObservability.ts` + `src/components/ClientObservabilityReporter.tsx`. No crear reportadores paralelos.
- Nuevas integraciones críticas deben reportar fallos mediante `reportOperationalIncident()` y logs estructurados; no volver a `console.warn/error` aislados cuando el evento requiera seguimiento operativo.


Esta lista no reemplaza la búsqueda en el repositorio: es un punto de partida.

## 4. Configuración estructurada y compatibilidad histórica

`OrderItem.configuration` es información persistida y crítica.

Para pizzas y combos:

- no reconstruir la configuración desde texto visible;
- no asumir que todos los pedidos históricos tienen exactamente la estructura más nueva;
- para combos, los lectores deben soportar la forma histórica `pizza.flavor` y la forma actual `pizza.flavors`;
- la presentación debe pasar por `src/lib/orderPresentation.ts` siempre que sea posible;
- si una vista necesita una presentación especial, debe usar los datos normalizados del presentador compartido y no volver a interpretar el JSON por su cuenta.

## 5. UI pública e interna

Antes de crear o modificar tipografía, tamaños de texto, estados o jerarquía visual, revisar `docs/UI_VISUAL_SYSTEM.md` y reutilizar la escala `.alento-ui-*` definida en `src/app/globals.css`. No introducir microtexto funcional menor a 10 px ni tamaños arbitrarios cuando exista un rol tipográfico equivalente.

Reutilizar la lógica no significa forzar la misma interfaz.

La app pública, POS, Pedidos, Cocina y Repartidor pueden tener experiencias distintas, pero deben compartir reglas de negocio, configuración, precios y normalización cuando representan la misma acción.


### Compra guiada pública: estándar obligatorio

Para nuevos productos y nuevas opciones del catálogo público, usar el flujo existente `PublicProductConfigurator` o la presentación pública de `CustomPizzaConfigurator`, con `PublicPurchaseHeader`, `PublicPurchaseControls` (Choice, Optional y Footer), `publicPurchaseShellClass` y el plan de pasos de `publicPurchaseFlow.ts`/ `pizzaHalfPresentation.ts`. No crear modales o estilos de compra paralelos. STANDARD sin decisiones obligatorias mantiene alta directa. Pasos derivados del catálogo, no del nombre comercial; solo decisiones necesarias; extras/notas opcionales desplegables donde ya se admiten; selección explícita, precio vigente y acción fija. Conservar reglas compartidas, navegación atrás, accesibilidad y pruebas de regresión para cada producto nuevo. Las opciones con imagen deben usar el área 1:1 sin recorte de Choice; las opciones sin imagen permanecen compactas. Borde, extras, nota y revisión usan el mismo desplegable rojo Optional con icono, valor cuando aplique y flecha de estado. No duplicar desplegables ni habilitar opciones no previstas en el producto. Ver `docs/UI_VISUAL_SYSTEM.md` y `docs/MENU.md`.


### Carrito público: presentación estructurada obligatoria

Las tarjetas del carrito oficial /cart reutilizan `PublicCartLine` y `presentPublicCartConfiguration` de `orderPresentation.ts`. No concatenar configuraciones en párrafos truncados ni interpretar nombres comerciales para determinar el tipo de producto. Tamaño, borde y forma identificables; ingredientes y mitades separados; pizzas de combo y grupos independientes; nota, cantidades y precio visibles. Mantener nombres y cantidades de snapshots, fallback de detail para productos simples o históricos sin configuración reconocida. El presentador es exclusivamente visual; no modifica almacenamiento, precio, configuración, inventario ni checkout. Ver docs/UI_VISUAL_SYSTEM.md y docs/MENU.md.


Las tarjetas con ingredientes personalizables muestran un contador compacto por sección a partir de las selecciones reales del snapshot, no de ingredientes cobrados ni de separadores del texto. No inferir ingredientes de especialidades ni mostrar contador para grupos de combo. Para extras se cuenta el número de selecciones distintas (no las unidades de una misma selección). Ver UI_VISUAL_SYSTEM.md y MENU.md.


### Sistema integral de configuración de productos: variante operativa POS

El POS activo /interno (StructuredPosPageV2) reutiliza PublicPurchaseHeader y PublicPurchaseControls (Choice, Footer, OperatorPurchaseShell, OperatorPurchaseSection, PurchaseSelectionPanel) en tema claro. Los productos configurables nuevos deben integrarse en esta presentación por tipo/reglas del catálogo, sin crear modales paralelos. El cliente conserva pasos guiados y tema oscuro; POS usa una pantalla desplazable con secciones fijas sin flechas: tamaño, borde (si aplica), forma/ingredientes/sabores y demás opciones, notas admitidas al final. Mitades simultáneas en ancho suficiente, conteos reales por mitad y filtros de catálogo; no mostrar PizzaHalfIndicator ni ayudas gráficas propias del cliente. Los productos con opciones conservan imágenes de catálogo. Usar OperatorPurchaseSection y PurchaseSelectionPanel, no PublicPurchaseOptional en el POS activo. Los builders y estimadores compartidos son la autoridad, también para indicar si se puede confirmar; conservar los handlers y contratos de alta/edición. No cambiar permisos, precios, snapshots, borradores o notas admitidas por un ajuste visual. Pedidos conserva sus recorridos actuales hasta aprobación de su rediseño. Ver POS.md, POS_CONFIGURATOR_VISUAL.md y UI_VISUAL_SYSTEM.md.


### Carrito integral cliente/POS

PublicCartLine es la tarjeta compartida de /cart y /interno; PosCartLine adapta el tema claro y las acciones operativas. Reutilizar presentPublicCartConfiguration para detalles y contadores de ingredientes. Resolver imagen POS desde catálogo sin cambiar el borrador; mantener fallback si falta. Editar con botón independiente de cantidades y solo cuando el producto configurable esté disponible. Los grupos de productos de combos POS muestran imagen cuadrada cuando existe, incluso con una sola opción. No duplicar presentadores, precios ni acciones. La variante clara del POS usa densidad compacta: miniatura 48 px, contador 26 px, margen 8 px y Editar a la derecha; mantener áreas táctiles de 48 px por defecto, reducir controles solo con puntero fino, sin truncar ingredientes ni alterar el tema oscuro del cliente.


Para alertas de Cocina reutilizar KitchenOrderAlerts, kitchenSpeech y kitchenAudio: una fuente de ingreso visible, cola por dispositivo, voz local en español y fallback tradicional. Push solo refresca para evitar duplicados. No exponer campos financieros/cliente ni enviar notas a TTS externo; no cambiar estados de preparación por avisos. Ver docs/KITCHEN.md.


Para personalización de voz operativa, reutilizar kitchenSpeech/kitchenAudio, preferencias locales y selector de voces locales en español. Mantener acceso mínimo a personal activo mediante GET /api/cocina/staff (ADMIN/KITCHEN, id/name, rol KITCHEN); no duplicar trabajadores ni consultar Turnos/Nómina para anunciar nombres. No confundir asignación local de audio con asignación de pedido o turno. Mantener fallback tradicional y prueba ficticia. Ver docs/KITCHEN.md.

## 6. Idioma visible y localización

El idioma de producto de Alentó App es **español de Colombia (`es-CO`)**.

Reglas obligatorias:

- todo texto visible para clientes, colaboradores y administradores debe estar en español claro de Colombia;
- botones, filtros, estados, validaciones, mensajes de error y ayudas no deben exponer códigos técnicos en inglés cuando exista una equivalencia operativa;
- fechas visibles deben usar formato/localización `es-CO` y zona horaria `America/Bogota` cuando corresponda;
- moneda visible debe presentarse como pesos colombianos (COP);
- enums, nombres de columnas, rutas, acciones de auditoría y contratos internos pueden permanecer en inglés para preservar compatibilidad;
- **no traducir valores persistidos solo por presentación**: crear/usar una capa de etiquetas en español;
- los códigos históricos también deben presentarse mediante esa capa cuando se muestren en UI;
- logs de infraestructura de npm, Prisma, Next.js, PostgreSQL o proveedores externos pueden permanecer en inglés porque no son copy del producto.

Auditoría usa como fuente de presentación compartida:

`src/lib/auditPresentation.ts`

Si se añade una acción, entidad, estado u origen nuevo a AuditLog, se debe añadir su etiqueta visible en español Colombia.

## 7. Checklist antes de cerrar un cambio

Antes de considerar terminado un ajuste:

- confirmar que no se creó un flujo paralelo a uno existente;
- revisar compatibilidad con registros históricos;
- revisar las pantallas activas que muestran o consumen el dato modificado;
- verificar imports y referencias de las rutas activas;
- comprobar que la corrección no cambie comportamiento no relacionado;
- documentar cualquier nueva fuente de verdad compartida;
- actualizar el documento canónico del módulo cuando cambie comportamiento, reglas, endpoints o persistencia;
- actualizar `docs/FEATURE_INVENTORY.md` cuando cambie una ruta, acceso, módulo o capacidad transversal;
- actualizar `docs/CURRENT_STATE.md` cuando cambie el estado general del producto;
- actualizar `docs/DEPLOYMENT.md` cuando cambien variables, scripts de arranque, infraestructura o estrategia de Prisma.

**Un cambio funcional no se considera terminado si el código y la documentación quedan desalineados.**

Si existe duda entre crear algo nuevo o extender un flujo actual, la opción por defecto es extender/reutilizar el flujo actual.
