# Repartidores y despacho

## 2026-12-19 — Recuperación del puente Pro 0.1.4

Responsable confirma despliegue anterior y fallo físico BRIDGE sin permisos; autoriza corrección. Web responde BRIDGE_ACK al saludo, reconoce BRIDGE_CONFIRMED y espera hasta 15 s antes de rechazar activación nativa. Conserva compatibilidad con saludo anterior y GPS web. Android en rama móvil reintenta solicitud y registra resultados. Sin cambios API, DB o infraestructura. CI y prueba física pendientes; revertir si regresión.

## 2026-12-19 — Corrección piloto canal GPS

PR #32 fusionado 7a7ef87; responsable confirma acceso y revocación de sesión en dos teléfonos, falla activación sin diálogo. Corrección autorizada: capturar puerto antes de hidratación y conservarlo entre rutas SPA, reconocer saludo por puerto y bloquear fallback en contexto nativo identificado. PWA normal conserva GPS web. Pendiente CI y prueba física; no se confirma solución todavía. Sin DB ni infraestructura. Revertir commit si regresión.


## 2026-12-19 — Renovación GPS en respuesta de ubicación

Candidato: solo tras escritura autorizada con sesión vigente y disponibilidad activa, devuelve renewedToken cuando queda menos de una hora de vigencia. Sin caché. Android debe consumirlo; pendiente CI y pruebas de revocación/renovación integradas. No desplegar aún.


## 2026-12-19 — Invalidar ubicación anterior al activar

CI #539 aprobado (50506346989). Activación limpia coordenadas y fecha anteriores; escritura de disponibilidad condicionada a versión de sesión vigente y usuario activo. Evita reutilizar ubicación antigua durante arranque. Pendiente CI, revisión de carreras, renovación de credencial y pruebas reales del canal. No desplegar aún.


## 2026-12-19 — Botón GPS nativo y confirmación (candidato)

DriverHome recibe saludo por MessagePort del origen Pro, evita watchPosition cuando hay canal, emite GPS_START con credencial y GPS_STOP al desactivar, espera primera coordenada ANDROID posterior al inicio (60 s), intenta revertir disponibilidad ante fallo. Pendiente CI y pruebas físicas, validar transporte real Chrome, navegación SPA, renovación, carreras y bloqueo de asignaciones durante activación. No desplegar todavía.


## 2026-12-19 — Asociación digital Pro para canal nativo

Se añade use_as_origin únicamente al certificado piloto Pro existente, sin cambiar Clientes. CI anterior 50503133578 aprobado. Pendiente puente runtime, permisos y validación real; no desplegar aisladamente. PR #32.


## 2026-12-19 — Disponibilidad administrativa solo desactivación

Autorizado: retirar activación remota de tienda; el repartidor se activa desde su dispositivo. Mapa muestra texto para inactivos y conserva Desconectar para activos sin pedidos pendientes. API PATCH rechaza active:true (409). Se mantiene protección existente de pedidos asignados. Candidato PR #32; CI nuevo pendiente. Sin cambios en producción. Puente Android aún pendiente.


## 2026-12-19 — Credencial GPS nativa (candidato)

PR #32, CI anterior 50501171844 aprobado. Se añade emisión POST /api/repartidor/location/credential exclusivamente Pro, sesión DRIVER/DISPATCH activa y disponible, origen exacto. Bearer firmado con dominio criptográfico separado, alcance ubicación, TTL 12 h, versión de sesión comprobada al escribir; API existente acepta WEB o ANDROID. Sin migración ni secretos nuevos. Pruebas unitarias de credencial añadidas; CI nuevo pendiente. Falta puente TWA verificado, servicio Android, renovación/fin de seguimiento, pruebas integradas y revisión de consumidores de source. No desplegar aún.


## 2026-12-19 — Candidato GPS: protección de escrituras y asignación manual

Fase 2: GPS general condiciona escritura a versión vigente, rol, activo y disponibilidad. GPS de pedido exige sesión del conductor además del token firmado; escritura condicionada dentro de transacción. Asignación manual exige disponibilidad y GPS reciente (umbral existente de 120 s), sin bloquear pedido ya asignado. Pendientes: pruebas de concurrencia y consumidores de enlaces firmados, revisión de todas las rutas de asignación, credencial nativa, UI y Android. Sin migraciones ni despliegue. Candidato no apto para producción todavía.


## 2026-12-19 — Candidato de sesión única de repartidores (fase 1)

Autorizado por responsable: GPS nativo, sesión única y protección de nuevas asignaciones. Fase 1 reutiliza sessionVersion: login DRIVER/DISPATCH incrementa versión atómicamente, logout revoca únicamente versión vigente, sesiones legacy sin versión se rechazan para esos roles. Se invalida fecha GPS general al cambiar sesión. Sin migraciones. Candidato aislado de main; no desplegar: faltan protección de rutas firmadas de pedido, escrituras concurrentes GPS, credencial nativa, asignaciones, pruebas y revisión de integración. Revert del commit como reversión de código; versiones ya revocadas no se restauran. No se modifican datos productivos.


Estado: **IMPLEMENTADO Y OPERATIVO**

Última actualización: **2026-10-24**

Este documento es la referencia canónica del flujo de repartidores de Alentó App.

## Acceso

Roles operativos:

- `DRIVER`;
- `DISPATCH` se conserva como rol legacy compatible.

Ruta principal:

- `/repartidor`.

La propia página valida sesión y rol. Operación puede gestionar asignación y disponibilidad desde Pedidos/Mapa De Entregas con los roles permitidos por backend.

## Persistencia principal

`Order`:

- `driverId`;
- `driverAssignedAt`;
- `driverLatitude`;
- `driverLongitude`;
- `driverLocationAccuracy`;
- `driverLocationUpdatedAt`;
- `driverEarningAmount`;
- `driverEarningBase`;
- `driverEarningRatePercent`;
- `driverEarningKind`;
- `driverEarningCreditedAt`;
- `deliveredAt`.

`User`:

- `driverAvailable`;
- ubicación general del repartidor;
- precisión y fecha de última lectura.

`OrderItem` conserva la verificación de despacho por conductor mediante `driverVerifiedAt` y `driverVerifiedDriverId`.

## Home del repartidor

`/repartidor` usa `DriverHome`.

Incluye:

- activar/inactivar disponibilidad;
- GPS general;
- mapa de solicitudes y pedidos propios;
- solicitudes disponibles;
- domicilios ya asignados;
- acceso al detalle;
- autoasignación;
- navegación inferior Solicitudes / Desempeño / Cartera;
- paneles financieros.

Cuando el repartidor se pone inactivo:

- se detiene el seguimiento general;
- se limpian coordenadas generales del servidor;
- no se permite desactivarlo remotamente si todavía mantiene domicilios activos.

Operación solo puede desactivar un repartidor mediante `/api/drivers/[id]/availability`.

## Solicitudes y autoasignación

Un repartidor disponible puede reclamar pedidos DELIVERY en estados habilitados.

Endpoint:

`POST /api/repartidor/requests/[id]/claim`

Protecciones:

- el pedido debe seguir sin `driverId`;
- el repartidor debe estar disponible;
- se respeta `maxConcurrentDeliveries`;
- se respeta el radio de aceptación cuando aplica;
- la escritura exige `driverId: null` en la condición para evitar que dos repartidores tomen la misma orden;
- si otro repartidor ganó la carrera, la solicitud se rechaza.

La capacidad y geocerca se configuran en `/configuracion`.

## Asignación desde operación

Pedidos y Mapa De Entregas permiten asignar/desasignar.

La desasignación de un pedido que ya estaba `OUT_FOR_DELIVERY` o `ARRIVED` devuelve la orden a `READY` y limpia la verificación correspondiente al conductor anterior.

Pedidos cerrados no permiten nuevas acciones de asignación.

## Detalle firmado

Ruta:

`/repartidor/pedido/[token]`

Responsabilidades:

- mostrar cliente, dirección y contenido;
- mostrar estado de cobro en lenguaje operativo;
- checklist persistente;
- compartir ubicación;
- iniciar navegación;
- avanzar estados.

El checklist vive en base de datos. No usar `localStorage` como fuente de verdad.

Una reasignación no puede reutilizar como válidos los checks hechos por otro conductor.

## Estados de entrega

Flujo:

```text
READY
→ OUT_FOR_DELIVERY
→ ARRIVED
→ DELIVERED
→ COMPLETED
```

Antes de `OUT_FOR_DELIVERY`:

- el checklist debe estar completo;
- debe existir una lectura GPS válida y reciente.

Al marcar `DELIVERED`, el detalle de repartidor se cierra y vuelve a la home al refrescar.

## Navegación y mapas

La navegación usa la ubicación viva del repartidor, el destino y la ruta vigente.

Reglas visuales compartidas:

- documento: `docs/MAPS_VISUAL_SYSTEM.md`;
- pedidos propios asignados usan la semántica visual definida allí;
- rutas múltiples conservan orden de paradas;
- el mapa administrativo muestra pedidos y repartidores;
- el mapa del cliente solo expone la ubicación correspondiente a su orden firmada.

## Seguimiento del cliente

`/seguimiento/[token]` se refresca automáticamente.

Durante la entrega puede mostrar:

- nombre del repartidor;
- ubicación de la moto;
- distancia restante;
- ETA;
- acción de contacto mientras el seguimiento está activo.

Endpoint firmado:

`GET /api/seguimiento/[token]/delivery-live`

No exponer ubicación de otros pedidos ni hacer búsquedas por teléfono arbitrario.

## Desempeño y cartera

Endpoint:

`GET /api/repartidor/finances`

La home muestra:

- entregas del período;
- ganancias;
- movimientos de ganancia;
- pagos realizados al repartidor;
- saldo de cartera.

La ganancia se acredita por pedido entregado y queda congelada en el propio `Order`.

Configuración:

- `earningPercent`: porcentaje del domicilio cobrado;
- `freeDeliveryEarning`: valor fijo cuando el domicilio al cliente fue gratuito.

Cambiar la configuración después no modifica ganancias ya acreditadas.

Los pagos al repartidor se registran como Salidas de Caja asociadas a `driverId`. Si una salida de pago al repartidor se elimina mientras la Caja correspondiente sigue abierta, el valor vuelve a su cartera.

Referencia contable: `docs/PAYMENTS_AND_CASH.md`.

## Archivos principales

- `src/app/repartidor/page.tsx`;
- `src/components/DriverHome.tsx`;
- `src/components/DriverOrderActions.tsx`;
- `src/components/DriverFinancePanels.tsx`;
- `src/app/api/repartidor/**`;
- `src/app/api/drivers/[id]/availability/route.ts`;
- `src/components/AdminDeliveryMapModal.tsx`;
- `src/lib/driverCapacity.ts` cuando aplique;
- `src/lib/deliveryStopOrder.ts`;
- `docs/MAPS_VISUAL_SYSTEM.md`.

## Reglas de no regresión

- no permitir doble asignación;
- no permitir salir sin checklist/GPS requerido;
- no usar estado visual como sustituto de validación backend;
- no perder verificación por conductor;
- no acreditar dos veces una ganancia;
- no recalcular retroactivamente ganancias ya acreditadas;
- no exponer GPS de un repartidor fuera del pedido firmado correspondiente;
- no contar pedidos programados fuera de ventana como solicitudes disponibles.
