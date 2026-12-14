# Cocina

Estado: **CERRADO PARA LA ETAPA OPERATIVA ACTUAL**

Ruta: `/cocina`

Este documento describe el funcionamiento vigente del tablero de producción.

## Objetivo

Cocina debe mostrar únicamente la información necesaria para preparar correctamente un pedido, con lectura rápida a distancia y sin información financiera.

Responsabilidades:

- ver pedidos que requieren preparación;
- identificar prioridad;
- interpretar configuración real;
- ver observaciones;
- marcar cantidades preparadas;
- completar preparación;
- liberar el pedido a la siguiente etapa.

Cocina no edita:

- precios;
- descuentos;
- pagos;
- cliente;
- domicilio;
- totales.

## Pedidos visibles

Cocina trabaja únicamente con pedidos en estados operativos de preparación:

- `CONFIRMED` cuando existe compatibilidad histórica;
- `PREPARING`.

Cuando el pedido cambia a `PREPARED`, sale de Cocina inmediatamente.

Convención importante:

- `PREPARING` = Preparando en Cocina;
- `PREPARED` = Horneando, fuera de Cocina;
- `READY` = salió del horno / listo.

## Pedidos programados

Cocina respeta `Order.scheduledFor`.

Regla vigente:

- el pedido programado no aparece durante toda la espera;
- entra al tablero exactamente al comenzar la ventana de **30 minutos antes** de la hora solicitada;
- se identifica con borde/acento violeta, icono de reloj y texto `PROGRAMADO`;
- el cronómetro de Cocina empieza a contar desde la entrada a la ventana, no desde la hora de facturación;
- el refresco operativo se realiza cada 5 segundos, por lo que la aparición ocurre con una tolerancia máxima aproximada de ese intervalo;
- al aparecer como un ID nuevo, `KitchenOrderAlerts` reproduce la alerta sonora si las alertas de Cocina están habilitadas en ese dispositivo;
- si el pedido se reprograma fuera de Cocina y luego vuelve a entrar, puede volver a generar la alerta;
- el endpoint de preparación bloquea cualquier intento de preparación antes de la ventana.

Esto evita que un pedido de las 18:30, tomado a las 16:35, sea preparado inmediatamente: Cocina lo recibe alrededor de las 18:00.

## Bebidas

Las bebidas **no son tareas de Cocina**.

Reglas:

- no se muestran como línea preparable;
- no cuentan para completar preparación;
- no bloquean `PREPARED`;
- agregar/editar únicamente una bebida no debe reactivar Cocina;
- un pedido compuesto solo por productos que no requieren preparación no debe quedar bloqueado en Cocina.

La identificación se basa en la categoría real `bebidas`, no en el nombre visible.

## Orden de preparación

Los **pedidos** se ordenan por su hora real de entrada a Cocina, del más antiguo al más nuevo.

Reglas:

- pedidos normales usan `createdAt`;
- pedidos programados usan `scheduledFor - ORDER_KITCHEN_LEAD_MS`;
- el pedido con mayor tiempo de espera ocupa siempre la primera posición;
- si dos pedidos tienen exactamente la misma hora de entrada, se desempata por `order.id`;
- el primer pedido visible se identifica además con `MÁS ANTIGUO`.

Dentro de cada pedido se prioriza:

```text
1. Pizzas
2. Antojos
3. Otros productos que sí requieren preparación
```

Los combos que contienen pizza se priorizan junto a pizzas.

## Distribución del tablero

En escritorio se muestran como máximo **2 pedidos por fila**.

No se vuelve a usar una tercera columna porque reduce demasiado el área útil de lectura de producto.

Dentro de cada pedido:

- se muestra **un producto por línea**;
- pizzas normales, antojos, combos y `PIZZA_CUSTOM` usan el mismo ancho disponible;
- tamaño, borde, sabor, extras, ingredientes y notas mantienen siempre una lectura horizontal consistente;
- cada tarjeta usa altura natural; no se estira artificialmente.

No volver a dividir productos de un mismo pedido en dos columnas: visualmente puede parecer que pertenecen a bloques distintos y reduce la claridad operativa.

## Encabezado general

El header de Cocina usa el lenguaje visual compartido de Alentó.

Texto vigente:

`Lo que entra, lo que se prepara y lo que ya puede salir.`

El contador superior muestra únicamente:

- etiqueta `COCINA`;
- número de pedidos.

## Encabezado de cada pedido

Muestra:

- código comercial, por ejemplo `POS-0011`;
- modalidad;
- estado;
- nombre del cliente de forma sutil;
- reloj + minutos transcurridos.

El nombre del cliente usa peso moderado y `font-synthesis: none` para mantener nitidez.

No se muestra barra de progreso general.

## Cronómetro

El contador muestra:

- icono de reloj;
- número de minutos;
- sufijo visible `min`.

El color cambia con la antigüedad para facilitar lectura operativa.

## Producto

Cada línea preparable muestra:

- cantidad;
- nombre;
- controles de preparación si todavía está pendiente;
- configuración necesaria;
- observación, si existe.

Cuando una línea ya está completamente preparada, los controles `− N/N +` desaparecen porque dejan de aportar una acción válida.

## Jerarquía visual de una pizza

La lectura se organiza en este orden:

```text
[TAMAÑO] [BORDE]
[SABOR] o [SABOR 1] - [SABOR 2]
[+ EXTRA] [+ EXTRA]
[! NOTA]
```

### Tamaño y borde

Tamaño y borde ya no usan chips pequeños equivalentes.

Cada uno tiene un distintivo grande propio:

- **Tamaño**: icono de regla, etiqueta `TAMAÑO`, valor grande y color según tamaño;
- **Borde**: icono circular, etiqueta `BORDE`, valor grande y color según tipo de borde.

La intención es que el cocinero no dependa solo del texto para diferenciarlos.

### Sabores y especialidades

Los sabores usan el mismo lenguaje visual que Tamaño y Borde:

- tarjeta grande con etiqueta `SABOR`;
- icono propio de pizza;
- nombre de la especialidad en mayúscula y alto contraste;
- color estable por especialidad para reconocimiento rápido;
- en pizzas normales se muestran en la **misma fila de configuración** que Tamaño y Borde;
- solo saltan a una segunda línea si el ancho disponible no alcanza.

Paleta vigente:

- La Paisa → ámbar;
- Hawaiana Clásica → fucsia;
- Hawaiana Chick → morado;
- Chicharrona → naranja;
- Napolitana → rojo;
- Pollo & Champiñón → teal;
- Fiesta Pepperoni → rosa/rojo;
- Tropical → rosa;
- Carnes Tradicional → piedra/oscuro;
- Criolla Tradicional → amarillo;
- Vegetariana → verde lima;
- Mexicana Especial → rojo intenso;
- especialidades nuevas sin regla explícita → violeta como fallback.

En pizzas de dos sabores, cada mitad recibe su propia tarjeta (`MITAD 1` / `MITAD 2`) y conserva el color de la especialidad elegida.

No volver a mostrar sabores como chips pequeños de texto si tamaño y borde usan distintivos grandes.

Los tamaños tienen color diferenciado para reconocimiento rápido:

- Personal;
- Mediana;
- Grande;
- Extra.

Los bordes también tienen diferenciación visual, incluyendo reglas para:

- Tradicional;
- Mozzarella;
- Bocadillo;
- Salchiborde;
- fallback neutral para otros bordes.

El valor visible incluye el snapshot recibido, por ejemplo:

`MEDIANA · 27 CM`

## Sabores

Los sabores se muestran como chips sin etiquetas redundantes `Sabor 1` / `Sabor 2`.

Un sabor:

`[ CHICHARRONA ]`

Dos sabores:

`[ CHICHARRONA ] − [ NAPOLITANA ]`

En Cocina se elimina visualmente el prefijo `½`; la proporción estructurada sigue existiendo en `OrderItem.configuration`.

## Antojos e ingredientes

Todos los productos de categoría `antojos`, tanto facturados por separado como incluidos en combos, se muestran como tarjetas de lectura rápida con icono, etiqueta `ANTOJO`, nombre en mayúscula y color estable según el producto. La misma tarjeta se reutiliza en ambos contextos para mantener una lectura consistente. Las opciones de combos que no correspondan a antojos conservan su presentación compacta.

Los ingredientes de `PIZZA_CUSTOM` y los extras de pizza usan una paleta por ingrediente para reconocerlos más rápido:

- Albahaca y orégano → verde.
- Tomate → rojo.
- Cebolla → violeta.
- Pimentón y ají → verde lima.
- Champiñón, chicharrón y carnes → piedra/oscuro.
- Quesos → ámbar.
- Jamón y tocineta → rosa.
- Pepperoni, chorizo y salchicha → naranja.
- Pollo → teal.
- Aceitunas y anchoas → gris.
- Piña, maíz y plátano maduro → amarillo.
- Ingredientes nuevos sin regla explícita → violeta como fallback.

El texto del ingrediente siempre permanece visible en mayúscula y con contraste alto: el color ayuda a reconocerlo, pero no reemplaza el nombre.

## Arma Tu Pizza

`PIZZA_CUSTOM` se trata como pizza de prioridad alta en Cocina.

La configuración llega estructurada desde el pedido y debe mostrar:

- tamaño;
- borde;
- forma: `Completa` o `Mitad y mitad`;
- ingredientes completos o separados como `Mitad 1` / `Mitad 2`.

Ejemplo conceptual:

```text
1× Arma Tu Pizza
[MEDIANA · 27 CM] [BORDE MOZZARELLA]
MITAD Y MITAD
Mitad 1: Piña, Jamón
Mitad 2: Plátano Maduro, Chicharrón Carnudo, Jamón
```

Cocina **no recalcula precio**. El valor fue normalizado server-side al crear/editar el pedido; Cocina consume el snapshot estructurado únicamente para preparación.

La UI de Cocina presenta `PIZZA_CUSTOM` de forma operacional:

- `Pizza completa`: un bloque único con todos los ingredientes separados;
- `Mitad y mitad`: dos bloques visualmente distintos, `Mitad 1` y `Mitad 2`;
- cada ingrediente se muestra como etiqueta individual;
- tamaño, borde y forma permanecen visibles arriba;
- no se muestra el cálculo monetario de ingredientes en Cocina para evitar ruido durante preparación.

No convertir las mitades en una nota libre: los IDs de los ingredientes deben permanecer en `OrderItem.configuration`.

Los ingredientes de `PIZZA_CUSTOM` se muestran en Cocina en **MAYÚSCULA**, con tipografía reforzada y chips de mayor altura para lectura rápida a distancia.

## Combos con pizza

Los combos que contienen pizza deben conservar una lectura visual similar a una pizza individual.

Regla de presentación en Cocina:

- el nombre del combo permanece como título principal;
- cada pizza del combo se muestra en un subbloque propio;
- el tamaño se presenta con el mismo estilo de chip usado por pizzas;
- el sabor se presenta como chip destacado;
- si el combo contiene más de una pizza, se identifican como `Pizza 1`, `Pizza 2`, etc.;
- antojos y otros acompañantes se muestran debajo como bloques secundarios con el nombre real del grupo;
- bebidas/gaseosas no se muestran en Cocina;
- no reconstruir bordes ni extras que el `ComboOrderConfiguration` actual no persista;
- evitar volver al formato de texto corrido tipo `Pizza 1: ... Antojo: ...`.

Ejemplo conceptual:

```text
1× Combo Inseparable

PIZZA
[MEDIANA · 27 CM] [HAWAIANA CLÁSICA]

ANTOJO
[PALITOS CON QUESO]
```

La prioridad es que Cocina pueda identificar de un vistazo qué pizza debe preparar dentro del combo.

## Ingredientes extra

Los extras aparecen después de los sabores, en una misma zona visual:

```text
[+ PEPPERONI] [+ PLÁTANO MADURO] [+ CEBOLLA]
```

No se presentan como texto corrido `Extra: ...`.

## Nota de preparación

Si una pizza tiene `OrderItem.notes`, Cocina la destaca con un bloque ámbar.

Características:

- sin título redundante `Nota de preparación`;
- icono de alerta;
- texto en mayúsculas visuales;
- no modifica el valor almacenado;
- no existe línea divisoria antes de la nota.

Ejemplo:

`! SOLO PIÑA`

## Preparación por cantidades

Cada `OrderItem` tiene:

- `quantity`;
- `preparedQuantity`.

Mientras una línea esté incompleta aparecen controles compactos en la esquina superior derecha:

```text
− 0/2 +
```

El operador puede preparar unidad por unidad.

Cuando:

`preparedQuantity >= quantity`

la línea se considera completa y los controles dejan de mostrarse.

## Entrega de Cocina al horno

El endpoint de preparación recalcula solo líneas que requieren Cocina.

Cuando todas las líneas cumplen:

`preparedQuantity >= quantity`

el pedido pasa automáticamente al estado técnico:

`PREPARED`

En la operación de Alentó, `PREPARED` significa **Horneando**.

En ese mismo momento:

- el pedido desaparece de `/cocina`;
- Cocina ya no tiene acciones sobre ese pedido;
- no existe en Cocina un botón “Salió del horno”;
- el hornero/operación controla la siguiente transición.

Flujo:

`PREPARING → PREPARED → READY`

Lectura visible:

`Preparando → Horneando → Listo`

La transición:

`PREPARED → READY`

la realiza el hornero cuando el producto realmente sale del horno.

Para Recoger/Local, `READY` se presenta al cliente como **Listo para recoger**. Para Domicilio, se presenta como **Listo** antes de pasar a En camino.

Esta separación evita saturar el tablero de Cocina con pedidos que ya terminaron su fase de preparación.

## Ediciones provenientes de Pedidos

Si Pedidos modifica una línea que requiere preparación:

- nuevas unidades empiezan pendientes;
- una nueva pizza vuelve a requerir Cocina;
- cambiar una nota de una pizza preparada reinicia su preparación para que Cocina vea la nueva instrucción;
- agregar únicamente bebidas no debe reactivar Cocina.

## Refresco

La pantalla refresca pedidos cada 5 segundos sin necesitar un botón manual de actualización. Este intervalo también controla la entrada visual y sonora de pedidos programados.

## Consecutivo

Cocina usa el mismo código comercial global que POS y Pedidos.

No construir códigos desde `Order.id`.

## UI cerrada para esta etapa

Se eliminó información considerada ruido:

- progreso porcentual total;
- texto `Completa todos los productos...`;
- duplicados `1/1 preparado` cuando ya existen controles;
- texto `MIN`;
- bebidas;
- footer grande para READY.

La interfaz está optimizada para lectura a distancia.

## Archivos principales

- `src/app/cocina/page.tsx`
- `src/app/api/orders/route.ts`
- `src/app/api/orders/[id]/items/[itemId]/prepared/route.ts`
- `src/app/api/orders/[id]/status/route.ts`
- `src/lib/orderPresentation.ts`
- `src/lib/orderWorkflow.ts`
- `src/lib/orderCode.ts`

## Reglas de no regresión

- no volver a mostrar bebidas como preparación;
- no bloquear PREPARED por una bebida;
- no volver a mostrar pedidos PREPARED/Horneando en Cocina;
- no reintroducir en Cocina la acción PREPARED → READY; esa acción corresponde al hornero/operación;
- no ocultar notas de producto;
- no mostrar información financiera en Cocina;
- no reconstruir configuración desde texto si existe estructura;
- no volver a mostrar barras/progreso redundante;
- no reintroducir controles de cantidad cuando una línea ya está completa;
- conservar prioridad pizzas → antojos → otros.

## Prisma

Los cambios de cierre documentados no requieren un cambio adicional del schema.


## Avisos de voz — 2026-12-13

La campana abre configuración por dispositivo. Modo tradicional (predeterminado, mantiene patrón), voz resumida (código, unidades pendientes, tamaño, borde, forma, acompañantes, aviso de nota) y voz detallada (también sabores, mitades, extras, notas). Los combos se descomponen en pizzas y acompañantes con cantidades reales; no anunciar bebidas ni precios ni datos del cliente. Los bordes no persistidos se omiten. Un timbre breve precede la voz; se usa SpeechSynthesis con voz local española, preferencia es-CO. Si no hay voz o falla, se intenta sonido tradicional. Volumen y modo se guardan en navegador. Botón Probar anuncio reproduce ejemplo ficticio sin registrar pedido; activar alertas para nuevos ingresos. Verificar audio al empezar jornada; necesita navegador abierto y permiso/interacción local. Push conserva su funcionamiento, solo refresca el tablero; sonido/voz salen de un único detector de ingresos visibles, tras primera carga exitosa y ajuste de anticipación. No anunciar pedidos antiguos al recargar, no repetir en polling, permitir reingreso legítimo. Cola serial, cancelación al desactivar, omitir pedidos que ya salieron mientras esperan. Los pedidos programados respetan la ventana configurada de Cocina. No se cambia la preparación ni la facturación. Archivos: KitchenOrderAlerts.tsx, cocina/page.tsx, kitchenSpeech.ts, kitchenAudio.ts. Ver HANDOFF para CI y validación real.


## Personalización de anuncios — 2026-12-13

Además de tradicional/resumido/detallado, modo personalizado con número, cantidades, tamaño, borde, sabores, ingredientes, acompañantes y notas. Selección manual de trabajador activo con rol KITCHEN desde directorio mínimo; opcional anunciar primer nombre en cualquier modo de voz. Se conserva solo ID local, se refresca directorio y se omite nombre si falla o no está disponible. Revisar asignación al cambiar turno; no modifica WorkShift ni asigna pedidos. Voz local española seleccionable, velocidad/tono, volumen hasta 100%, timbre normal/reforzado o solo voz; fallback tradicional vigente. Timbre reforzado duplica ganancia nominal (0,24 → 0,48), no volumen percibido ni ganancia de voz. Probar anuncio y vista previa comparten generador. Conserva ajustes anteriores, cola y detector de ingresos. Ver HANDOFF para CI y validación real.


Resultado posterior: CI #493 aprobado para db56ed8, suite completa en Actions. Validación acústica integral y SHA de EasyPanel pendientes de evidencia. Próxima reutilización del motor de audio en pagos según propuesta separada, sin modificar Cocina todavía.


## 2026-12-14 — Pantalla cliente de Cocina (aprobada)

Propuesta visual de dos modos aprobada por el responsable: monitor 16:9 con Preparación, Horneando y Listo, y publicidad en espera. Base main `dcefac3d610689a1da6a45cdc8c55c3fe10835d8`, Quality CI #494 aprobado (https://github.com/deswebgroup/alento-app/actions/runs/49177030101). Nueva ruta `/cocina/pantalla` ADMIN/KITCHEN, pestaña independiente sin barra lateral. GET `/api/cocina/pantalla` protegido, no-store, exclusivamente lectura de Order, proyección código/modalidad/etapa; Local y Recoger, sin domicilio, sin nombres ni finanzas. CONFIRMED histórico dentro de ventana aparece como Preparación; PREPARED Horneando; READY Listo hasta cierre/cancelación; ventana configurable compartida y bebidas no preparables. Actualización automática cada 5 s sin acciones de pedido; error explícito no equivale a lista vacía. Modo espera solo tras respuesta exitosa vacía; rotación 16:9 a pantalla completa, fallback de marca sin imágenes, configuración ADMIN en Personalización con hasta seis WebP 1920×1080, límite 400 000 caracteres por imagen, intervalo 5–30 s, orden y activación. AppSetting independiente `kitchen.customer_display` con auditoría sin blobs y validación de formato, dimensiones y decodificación. No cambia Home/Menú, operaciones, pagos, Push/voz, n8n ni schema Prisma. Archivos y contrato en KITCHEN.md; pruebas Vitest de proyección, permisos y errores incluidas. No fue posible ejecutar instalación/build local por falta de acceso de red del entorno; exigir Quality CI exacto del cambio antes de desplegar manualmente alento-app. Validar permisos, transición de pedidos reales sin generar pedidos de prueba productivos, salida de finalizados, aislamiento de domicilios, rotación/recuperación de red y TV/móvil. Sin migraciones ni variables nuevas; rollback mediante revert del commit, conservar AppSetting; no borrar datos. Despliegue y validación productiva pendientes. Los avisos de pago permanecen en investigación separada. PR #22, #21 y #5 quedan intactos.

### Archivos y funcionamiento

- `src/app/cocina/pantalla/page.tsx`: pantalla adaptable, sin AppShell, actualización no superpuesta cada cinco segundos, paginación de grupos de cinco cada ocho segundos; pantalla completa si el navegador lo permite; no emite sonidos ni modifica pedidos.
- `src/app/api/cocina/pantalla/route.ts` y `src/lib/kitchenDisplay.ts`: selección mínima, filtros de estado/modalidad y ventana de programación; usa `orderCode`, `isInKitchenWindow` y `fulfillmentLabel`. `kitchenLeadSettings.ts` comparte lectura del ajuste existente con la API de anticipación sin alterar su escritura.
- `src/app/api/cocina/pantalla/configuracion/route.ts`: GET ADMIN/KITCHEN (solo activas para pantalla), PUT solo ADMIN; WebP verificado con sharp; AppSetting separado, orden del array y duración global; no almacenar imágenes en auditoría. Configuración se consulta al entrar en espera y cada 60 s mientras está vacía.
- `src/components/KitchenDisplaySettings.tsx`: carga múltiple, activación, orden, vista previa, guardar independiente de Home/Menú; `prepareVisualImage.ts` extrae el preparador de imágenes existente conservando su valor por defecto.
- `src/app/cocina/page.tsx`, `src/components/AppShell.tsx`, `src/middleware.ts`, `src/lib/auditPresentation.ts`, `src/app/personalizacion/page.tsx`: acceso, protección, vista sin navegación y etiquetas. Regresiones: `kitchenDisplay.test.ts`, `api/cocina/pantalla/route.test.ts` y `api/cocina/pantalla/configuracion/route.test.ts` (permisos, filtro de activas, rechazo de archivo inválido y guardado/auditoría de WebP real).


## 2026-12-14 — Corrección de compilación de pantalla cliente

Quality CI [#496](https://github.com/deswebgroup/alento-app/actions/runs/49357265271) del SHA `03f54fcf32daa1f6001c06423882fe770ced8230` falló exclusivamente en TypeScript (TS7034 y TS7005, `KitchenDisplaySettings.tsx` líneas 44 y 55); instalación, Prisma, migraciones efímeras, consistencia del esquema y lint aprobados; tests y build omitidos por el fallo. #495 pertenece al commit anterior `7e560a6` y no acredita la revisión vigente. El responsable informó que no desplegó. Se importa el tipo compartido `DisplaySlide` y se declara `const slides: DisplaySlide[] = []` en la carga de imágenes; corrección dentro de la implementación aprobada, sin cambios de UI, contratos, datos, permisos, estados, dependencias o infraestructura. No se desactiva ningún control. Reversión por commit; no requiere migración ni variables. Pruebas locales completas no disponibles por restricción de red; verificar nuevo Quality CI del SHA exacto, incluidos tests y build. No desplegar con CI pendiente/fallido; validación en EasyPanel y TV pendiente. PR #22, #21 y #5 intactos.



## 2026-12-14 — Corrección de guardado de publicidad Full HD (aprobada)

Base `8a08f8355f48bf9479819c1617ace644e124da34`, [Quality CI #497](https://github.com/deswebgroup/alento-app/actions/runs/49357984566) aprobado. Evidencia del responsable: PUT de 329043 bytes devuelve HTTP 500 HTML; runtime Next registra `Response body object should not be disturbed or locked` en fromNodeNextRequest antes del handler. Hipótesis consistente con https://github.com/vercel/next.js/issues/83453 y #85416; no se atribuye al límite de imagen. Aprobación explícita tras comparar Home/Menú: excepción exacta del matcher únicamente para `/api/cocina/pantalla/configuracion`, conservando requireStaffSession ADMIN/KITCHEN GET y ADMIN PUT, sesión revocable, rechazo Next-Action en GET/PUT, no-store/noindex e ID de solicitud propio; la renovación de cookie sigue en las demás rutas de staff. No modificar otras rutas, Home, Menú, pedidos, audio, n8n ni configuración de infraestructura. `KitchenDisplaySettings.tsx` conserva borrador si falla, interpreta errores HTTP/HTML sin SyntaxError, compresión inicial 0.95 con fallback. `kitchenDisplay.ts` y handler validan máximo 1 MiB WebP decodificado por imagen (seis, 1920×1080, 16:9), límite total acotado incluso sin Content-Length; sharp valida formato/dimensiones y decodificación; transacción/auditoría y clave AppSetting intactas. No migración ni variables nuevas. Pruebas unitarias actualizadas y nueva regresión HTTP real después del build en Quality CI con DB efímera exclusivamente: permisos/revocación, Next-Action, carga repetida >1 MiB, lectura, rechazo de imagen inválida, auditoría y aislamiento de Home. No fue posible ejecutar suite local: DNS del entorno no resuelve GitHub. CI exacto y validación de guardado real pendientes. EasyPanel: verificar backup reciente, desplegar manualmente solo alento-app si CI verde, guardar imágenes reales y revisar TV/rotación y logs; no reiniciar otros servicios. Reversión: revertir código; si existen imágenes por encima del límite anterior, preservar AppSetting y reducirlas solo con autorización antes de volver a una versión que no las lea. PR #22/#21/#5 intactos.



## 2026-12-14 — Publicidad con archivos originales (aprobada)

Base `2d4a946c532f7c5f55e6e8a310742a440fe7bb87`, [Quality CI #498](https://github.com/deswebgroup/alento-app/actions/runs/49362964078) aprobado; el responsable confirmó guardado y funcionamiento real y reportó pixelación. Aprobó preservar PNG/JPG/WebP, resolución original (Full HD/4K), sin canvas, recorte ni recodificación, seis imágenes hasta 20 MiB cada una. VPS de 200 GB según responsable; espacio libre y RAM no verificados. Tabla aditiva `KitchenDisplayImage`, migración `20261214000000_kitchen_display_original_images`, almacenamiento binario PostgreSQL con ID SHA-256, metadatos y deduplicación, siguiendo patrón de ProductImage/NotificationImage sin mezclar sus archivos. POST binario individual en la ruta exacta ya excluida del matcher `/api/cocina/pantalla/configuracion`, ADMIN, rechazo Next-Action, límite de bytes por streaming, validación Sharp sin transformación: imágenes estáticas de hasta 16 777 216 píxeles y dimensión máxima 8192; GET binario por `?image=sha256` ADMIN o KITCHEN solo si activa, revalidación privada ETag, nosniff. GET/PUT JSON de configuración mantiene contrato y admite antiguos WebP y referencias locales con metadatos verificados en DB. Clave `kitchen.customer_display.v2` con fallback a clave histórica `kitchen.customer_display` intacta para rollback; guardar configuración y auditoría atómicamente, auditoría sin bytes. Cargar original no publica hasta Guardar. Biblioteca conserva archivos no referenciados (incluidos borradores) sin borrado automático; cuota total de 2 GiB menos un byte, deduplicación y altas serializadas con lock acotado a biblioteca. Si se alcanza cuota, revisión de retención separada; no borrar datos sin permiso. UI indica original/resolución/formato/peso y WebP histórico, recomienda 16:9, admite márgenes sin deformación para otros formatos. Precarga/decodificación del siguiente archivo; se mantiene actual hasta disponer del siguiente; sin canvas ni optimizador. No altera ciclo de pedidos, Home/Menú, n8n, infraestructura o variables. Pruebas unitarias y ampliación del smoke HTTP real en DB efímera CI: compatibilidad histórica, permisos, SHA-256 y bytes de PNG 4K/JPG/WebP, deduplicación, rechazo de formato falso/referencia inexistente, ETag, auditoría y protección de Home. No se pudo ejecutar suite local por DNS sin GitHub; exigir CI exacto antes de despliegue. EasyPanel: verificar respaldo remoto reciente y espacio/recursos, desplegar manualmente solo alento-app; arranque aplica migración aditiva; verificar logs, subir los originales nuevamente y probar monitor/rotación/interrupción por pedidos. Rollback de código a `2d4a946` conserva tabla y configuración v2; revisión antigua muestra la configuración histórica, sin perder archivos; no eliminar tabla ni restaurar DB. Si se edita configuración antigua durante rollback, reconciliar antes de volver a v2. PR #22/#21/#5 intactos. Validación visual y de producción de esta mejora pendientes.



## 2026-12-14 — Encabezado compacto de Cocina (aprobado)

Base `605e55f7dcd7c12841f4dcd253772b426c34b8ba`, [Quality CI #499](https://github.com/deswebgroup/alento-app/actions/runs/49366910810) completado con éxito, incluida migración aditiva de originales y regresión HTTP. El responsable solicitó unificar botones desiguales antes de desplegar y aprobó mockup de iconos en escritorio/móvil. Cambios exclusivamente visuales en `src/app/cocina/page.tsx`, `src/components/KitchenOrderAlerts.tsx`, `src/app/globals.css`: clase compartida `.alento-ui-kitchen-action`, cuadrados 44×44 móvil y 56×56 escritorio, iconos 20/22, espaciado 6/8, bordes homogéneos, foco visible; pantalla cliente solo icono con title/aria-label, campana/volumen y punto de estado conservados, anticipación con icono ajustes, preparaciones `/masa` en rojo, contador Cocina alineado con texto existente. Contenedor flexible permite salto si el ancho no alcanza. No cambia destinos, funciones, audio, Push, permisos, pedidos, API, datos ni almacenamiento. Sin migración adicional ni variables. Verificar diff y Quality CI exacto; no se ejecutó suite local en este entorno y no hay captura real de la nueva interfaz. Al desplegar manualmente solo alento-app se incluye la migración aditiva de originales si aún no está aplicada; verificar backup reciente, logs, controles, responsive, carga de originales/TV. Reversión visual mediante revert de este commit conserva funcionalidad anterior y originales. PR #22/#21/#5 intactos. Despliegue y validación de este cambio pendientes.

