# Configuración operativa

Estado: **IMPLEMENTADO**

Última actualización: **2026-10-24**

Ruta: `/configuracion`

Acceso: **ADMIN**

Este documento describe la configuración operativa central de Alentó App. La persistencia vive principalmente en `AppSetting` bajo la configuración POS y es consumida por POS, checkout público, Pedidos, Cocina, reparto, Caja y clientes.

## Secciones vigentes

### Sede

Configura:

- dirección oficial;
- `placeId`;
- coordenadas;
- dirección formateada;
- pin de origen;
- horario de servicio por día.

El horario tiene:

- día;
- activo/inactivo;
- apertura;
- cierre.

Los pedidos programados deben caer dentro de estas ventanas. La validación existe también en backend; la UI no es autoridad.

### Domicilios

Configura bandas de cobertura:

- nombre;
- distancia mínima;
- distancia máxima;
- tarifa;
- activo/inactivo.

Incluye mapa visual de radios alrededor de la sede.

La tarifa comercial real se selecciona en servidor a partir de la ruta/distancia vigente. No volver a permitir que POS o Pedidos elijan manualmente una tarifa arbitraria.

Documentos relacionados:

- `docs/PUBLIC_CHECKOUT_MAPS.md`;
- `docs/DELIVERY_ZONE_ANALYTICS.md`;
- `docs/MAPS_VISUAL_SYSTEM.md`.

### Repartidores

Configura:

- `maxConcurrentDeliveries`;
- radio/geocerca de aceptación para autoasignación;
- `earningPercent`;
- `freeDeliveryEarning`.

Estas reglas son consumidas por el backend de reparto. No deben duplicarse como constantes de UI.

Documento: `docs/DRIVERS.md`.

### Clientes

Configura:

- habilitación de eliminación masiva de clientes sin pedidos.

La acción efectiva continúa protegida por backend y por las reglas de integridad del módulo Clientes.

Documento: `docs/CUSTOMERS.md`.

### Medios de pago

Permite:

- activar/desactivar medios configurados;
- revisar uso por rango de fechas;
- ver número de transacciones;
- monto;
- participación;
- pagos no clasificados.

Las estadísticas se basan en movimientos reales registrados, no convierten un `Payment PENDING` en ingreso.

Documento: `docs/PAYMENTS_AND_CASH.md`.

### Personalización pública

Personalización es una sección integrada de `/configuracion`; el acceso directo es `/configuracion?section=personalizacion`. La dirección histórica `/personalizacion` redirige a esa sección.

Allí se administran:

- imagen Home móvil;
- imagen Home escritorio;
- hero del menú público;
- publicidad original de la pantalla del local.

La personalización no debe crear una segunda configuración comercial.

## APIs principales

- `GET /api/settings`;
- escritura de `/api/settings` solo ADMIN;
- `GET /api/settings/payment-stats`;
- `POST /api/settings/store-reverse-geocode` cuando aplica;
- `GET /api/delivery/origin` para consumidores autorizados/públicos según middleware.

## Consumidores críticos

Cambios en Configuración pueden afectar:

- creación y edición de pedidos;
- pedidos programados;
- cobertura y tarifa de domicilio;
- checkout WEB;
- mapas;
- autoasignación de repartidores;
- cartera de repartidores;
- eliminación masiva de clientes;
- medios de pago visibles.

Por ello, todo cambio de estructura de `pos_settings` debe conservar defaults y compatibilidad con JSON histórico.

## Archivos principales

- `src/app/configuracion/page.tsx`;
- `src/app/api/settings/route.ts`;
- `src/app/api/settings/payment-stats/route.ts`;
- `src/components/StoreOriginMapPicker.tsx`;
- `src/components/DeliveryCoverageMap.tsx`;
- `src/lib/orderScheduling.ts`;
- `prisma/schema.prisma`.

## Reglas de no regresión

- no confiar únicamente en restricciones de formulario;
- no duplicar horarios o tarifas en otros módulos;
- no guardar secretos de integraciones dentro de configuración pública;
- no eliminar campos existentes de `AppSetting` sin migración/normalización compatible;
- no cambiar reglas de ganancia retroactivamente sobre pedidos ya acreditados;
- no permitir que una modificación visual de mapa cambie por sí sola la tarifa persistida.


### Pantalla cliente (2026-12-14)

Desde `/personalizacion` ADMIN gestiona hasta seis imágenes WebP 1920×1080, activación, orden y rotación de 5–30 segundos. Guarda de forma independiente en AppSetting `kitchen.customer_display`; no afecta `public.home` ni `pos_settings`. Consulta protegida para ADMIN/KITCHEN, escritura ADMIN auditada. Ver KITCHEN.md.


Publicidad del local (2026-12-14, corrección): seis imágenes WebP Full HD 1920×1080, máximo 1 MiB decodificado cada una, calidad inicial 95 % con fallback. Guardado atómico independiente de Home/Menú; ver KITCHEN.md. Sustituye el límite previo de 400 000 caracteres.


Publicidad original (2026-12-14): reemplaza límite de compresión WebP para nuevas cargas. Hasta seis PNG/JPG/WebP originales de 20 MiB, Full HD/4K, estáticos, sin recorte. Se indica calidad/metadata y se conserva histórico. Guardar aplica carrusel; carga individual binaria no lo publica. Ver KITCHEN.md.


## 2026-12-14 — Personalización: reorganización visual (aprobada)

Base `2925fa966c70c8790084f499ec6f76a8cdf3385f`, [Quality CI #500](https://github.com/deswebgroup/alento-app/actions/runs/49369599915) aprobado. Responsable aportó captura de Personalización con vistas previas desproporcionadas y aprobó mockup comparativo. En `src/app/personalizacion/page.tsx` se compacta hero, cuatro resúmenes enlazados a secciones, Home móvil/PC con altura de preview equilibrada, portada menú con imagen contenida y metadatos/acciones al lado, apilados en móvil. Guardar Home y menú mantiene endpoint existente. `src/components/KitchenDisplaySettings.tsx`: barra de rotación/capacidad/activas, galería responsive con orden, miniatura completa, metadatos, estado y acciones alineadas, advertencia de resolución baja y pie de guardado independiente; resumen comparte únicamente estado visual, no duplicación de fetch; volver a Configuración también advierte borrador de publicidad. `src/app/globals.css`: estilos `.alento-ui-personalization-*` acotados, escala existente, foco visible y objetivos táctiles. No se modifica AppShell/nav global (diferencia deliberada respecto al mockup), ni endpoints, almacenamiento, imágenes originales, permisos, pedidos o schema. Se corrige texto del aviso para distinguir Home/Menú procesados y publicidad original. No se introducen acciones de edición ficticias; se conservan subir, activar, mover, retirar, descartar, guardar y ver. Reversión: revert de commit visual, sin tocar datos. No se pudo clonar/ejecutar suite local por DNS sin GitHub; revisión de diff y CI exacto requeridos. Validar en escritorio/móvil: imágenes completas y controles alineados, estado vacío, carga/error, borradores independientes, reset y guardado, monitor y originales sin cambios. Despliegue manual solo alento-app; sin nueva migración ni variables; si migración de originales anterior sigue pendiente, verificar backup y arranque. No se confirma SHA exacto desplegado; captura aportada evidencia UI de originales. PR #22/#21/#5 intactos.



## 2026-12-14 — Personalización: tarjetas y modales centrados (aprobada)

Base `80fc2f14c9dd044017fea1ffb5fc27cd6a6d993b`, [Quality CI #501](https://github.com/deswebgroup/alento-app/actions/runs/49399162650) aprobado. El responsable rechazó la vista anterior por tipografía y espacios muertos y aprobó mockup de cuatro tarjetas compactas con modal específico centrado, escritorio/móvil. Se sustituye el listado largo por cuatro tarjetas clicables (Home móvil, Home PC, portada menú, pantalla del local), miniaturas reales contenidas, estado y metadatos con escala alento-ui. En `src/app/personalizacion/page.tsx` los tres primeros abren un mismo editor contextual en `<dialog>` nativo con foco/modalidad, Escape y cierre explícito; restablecimiento confirmado dentro del modal, sin overlay detrás del diálogo. El cuarto abre `KitchenDisplaySettings` en modal independiente, mantiene componente montado y borrador al cerrar; resumen reutiliza imágenes y estado existentes sin fetch adicional de configuración. Se conserva el guardado compartido Home/Menú (etiqueta explícita, advertencia de alcance) y el guardado independiente de publicidad. Cerrar no guarda ni descarta; el estado pendiente se muestra en cada tarjeta; se bloquea cierre durante carga/guardado y se mantiene aviso al salir de Configuración. Controles y handlers de archivo, reset y persistencia existentes; no cambios de API, originales, permisos, AppShell, pedidos ni base de datos. `globals.css` agrega estilo acotado de diálogo. Reversión mediante revert visual, sin datos/migraciones/variables. Revisar diff y Quality CI exacto; suite local no disponible por acceso de red; validación real pendiente (abrir/cerrar los cuatro modales, teclado/Escape/foco, móvil, imágenes completas, reset y borradores, carga/error/guardado independiente, televisor). Despliegue manual solo alento-app si CI aprobado. PR #22/#21/#5 intactos.



## 2026-12-14 — Personalización integrada en Configuración (aprobada)

Base `3aa4f9e7d09f749b2a15e90c7befdef8b68e5375`, [Quality CI #502](https://github.com/deswebgroup/alento-app/actions/runs/49402714500) aprobado. Responsable aprobó sexta sección del mismo módulo, dos tarjetas grandes por fila y modales centrados. `src/app/configuracion/page.tsx`: PERSONALIZATION usa selector existente, conserva encabezado y navegación y actualiza `section=personalizacion` sin navegación de página. Montaje diferido y componente oculto pero montado al cambiar sección para preservar borradores. `src/components/PersonalizationPanel.tsx` extrae editor previo sin duplicar handlers ni modales; dos columnas desde md, una en móvil, miniaturas más grandes, datos reales. `/personalizacion` redirige a `/configuracion?section=personalizacion`; ambas rutas ADMIN, middleware intacto. Guardado operativo global oculto en Personalización para evitar mezclar ajustes; panel ofrece Guardar Home y menú y publicidad mantiene guardado de su modal. Se mantienen estados, avisos de borrador, Escape y bloqueo de cierre durante guardado. No cambia lógica ni marcado de cinco secciones operativas, API, originales, schema, datos, AppShell ni n8n. Prueba HTTP CI ampliada para redirect y rol. Verificados handlers y marcado operativo idénticos. Validar CI exacto, navegación, borradores, guardados separados, cuatro modales y responsive. Suite local no disponible (DNS de GitHub); no asumir prueba visual. Sin migración ni variables. Reversión por revert del commit, no tocar datos. Despliegue manual solo alento-app, pendiente CI/validación. PR #22/#21/#5 intactos.

## 2026-12-15 — Imágenes públicas de alta calidad (aprobada)

Base `20f3f233b4270ed9559602183bfae95896cdd29b`, [Quality CI #504](https://github.com/deswebgroup/alento-app/actions/runs/49445270264) aprobado. Responsable reporta error HTML al guardar portada y aprobó conservar originales de Home móvil, Home PC y Menú; causa probable carrera de body Node middleware ya observada en TV, no confirmada por logs de este incidente. Nueva migración aditiva `20261215000000_public_visual_original_images`, tabla `PublicVisualImage` independiente de TV y productos, deduplicación SHA-256, original intacto JPG/PNG/WebP estático hasta 20 MiB, 16,7 MP y 8192 por eje; biblioteca acotada a ~2 GiB incluyendo derivados, sin borrado automático. Genera tres WebP proporcionales sin ampliar: small hasta 1080×2160 (92%, tope 2 MiB), standard 1920×2160 (94%, 3 MiB), high 3840×4320 (95%, 5 MiB); reduce calidad derivada solo si hace falta para respetar el límite, original jamás modificado. La carga individual POST binaria ADMIN y publicación PUT de referencias modificadas (16 KiB) usan `/api/public-home-admin` excluido exactamente del matcher, con autorización revocable, bloqueo Next-Action, noindex/no-store y request ID propios. Se extrae literalmente el lector de body acotado de TV a `readLimitedBody.ts` y se reutiliza su validador de originales sin cambiar comportamiento de TV. No se mezclan bibliotecas. GET administrativo devuelve settings y metadatos; original y miniatura privada requieren ADMIN. Al guardar se validan referencias, se publican y auditan atómicamente; no se auditan blobs. Configuración `public.home.v2` con fallback a `public.home` intacta; PUT antiguo de imágenes Base64 debe recargar la UI, GET público mantiene forma de settings. `/api/public-visual-images/[id]` solo sirve derivados de archivos ya publicados, ETag/caché inmutable 24 h por hash; una URL previamente publicada sigue siendo pública aunque cambie el banner, no hay listado y borradores/originales nunca públicos. Reset restaura pieza predeterminada, no elimina archivos. Home, Menú y Home 2 consumen lectura compartida y variantes según viewport; Android laboratorio (`bd00e48`) no consume esta API ni se modifica. UI conserva modales y cuadrícula, muestra metadatos originales y advertencia de proporción; tarjetas usan miniatura privada. Sin cambios de pedidos, pagos, catálogo, n8n, variables ni infraestructura. Regresiones unitarias y HTTP real en DB efímera: SHA-256, tamaños/formatos, roles/revocación, publicación, borradores, rechazo, ETag, compatibilidad histórica, aislamiento TV. No se ejecutó suite local por DNS sin GitHub. Verificar CI exacto, respaldo remoto reciente, capacidad libre y RAM VPS no verificadas; desplegar manualmente solo alento-app, confirmar migración y probar carga 20 MiB/visual en móvil y PC con red real. Reversión por código a base: conserva tabla y v2, muestra configuración anterior; no eliminar tabla/restaurar sobre producción; si hubo edición durante rollback, reconciliar claves antes de reactivar v2. PR #22/#21/#5 intactos. Validación visual y productiva pendientes.



## 2026-12-15 — Configuración: avisos flotantes y cierre tras guardar (aprobada)

Base `42385bfd50c19bd6ed676ef7ee788fa9d4c1bf3a`, [Quality CI #505](https://github.com/deswebgroup/alento-app/actions/runs/49578497394) aprobado. Responsable mostró guardado exitoso de Personalización en producción y solicitó cerrar modal al guardar y sustituir avisos persistentes por pop-ups. Aprobó mockup y alcance inicial de las seis secciones de Configuración. No existía un toast compartido; `FeedbackModal` es confirmación bloqueante y se conserva. Nuevo `ToastProvider` local a Configuración y reutilizable, `toastFeedback.ts` para temporizador y confirmación asíncrona; `.alento-ui-toast*` usa escala Alentó, tarjeta superior derecha (ancho adaptable en móvil), iconos, barra de duración, X, aria-alert/status y reducción de movimiento. Éxito 4 s, advertencia 5 s, error 8 s; pausa por cursor/foco, cancelación del temporizador al retirar, último aviso reemplaza anterior para evitar acumulación. Portal dentro del diálogo activo y popover manual top-layer; al cerrar vuelve al body. `PersonalizationPanel`: Home móvil, Home PC y portada comparten guardado existente, actualiza snapshot y cierra únicamente tras confirmación; `KitchenDisplaySettings`: guardado de publicidad independiente y callback de éxito separado del cierre manual bloqueado por busy. Si falla, conserva borradores y modal abierto; guardados, cargas y reset mantienen sus endpoints/payloads y calidad de archivos. `configuracion/page.tsx`: guardado operativo, avisos de ubicación y errores/rango de estadísticas en toast; estados de carga fallida, datos de estadísticas potencialmente desactualizados, cambios pendientes y confirmaciones sensibles siguen visibles como estado/contexto, no avisos persistentes de éxito. Sin cambios en otros módulos, APIs, permisos, schema, datos, dependencias ni infraestructura. Pruebas Vitest añadidas para tres duraciones, pausa/reanudación, cancelación, confirmación y fallo. Comprobación local aislada con Node 22 (copia del helper, fake timers y promesas) aprobada; prueba DOM aislada Chromium nativo valida popover por encima de dialog, botón clicable, traslado al body y ancho móvil. No equivalen a ejecución React/Next completa ni validación productiva; git ls-remote falla por DNS, suite completa y build pendientes de Quality CI exacto. Reversión: revert del commit UI sin migraciones ni datos. Validar producción con guardados Home/Menú y publicidad, fallo/reintento sin perder cambios, expiración y X, teclado/Escape, móvil y Configuración operativa. Despliegue manual únicamente alento-app cuando CI aprobado. PR #22/#21/#5 intactos.

