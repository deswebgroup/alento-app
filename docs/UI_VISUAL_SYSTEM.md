# Sistema visual y tipográfico de Alentó

## 2026-12-18 — Aviso de horario compacto

Aprobado sobre capturas reales: inicio conserva exclusivamente tarjeta blanca original; menú, carrito, club y perfil mantienen aviso flotante existente a 8 px del área segura superior, con contraste rojo reforzado, X y horario, sin botón ni modal Horarios duplicado. Se conservan estados dinámicos, sesión, animación accesible y API; no cambia SEO, pedidos, catálogo, DB ni Android. Horarios completos siguen en inicio. Base cd53863, CI previo 50440176508 success. Revisión estática; ejecución local no disponible, CI nuevo y pruebas visuales móvil/escritorio tras despliegue manual pendientes. Reversión mediante revert.

Última actualización del sistema de compra y carrito: 2026-12-13.

Este documento es la fuente canónica para tipografía operativa en superficies internas de Alentó App.

## Fuente

Usar siempre la pila de sistema definida en `src/app/globals.css`:

```css
system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif
```

No introducir fuentes externas salvo decisión explícita de marca.

## Escala tipográfica operativa

La escala oficial vive en variables CSS globales:

| Rol | Variable | Tamaño | Peso |
| --- | --- | ---: | ---: |
| Micro | `--ui-text-micro` | 10 px | 600 |
| Label | `--ui-text-label` | 11 px | 700 |
| Control | `--ui-text-control` | 13 px | 600 |
| Body | `--ui-text-body` | 14 px | 500 |
| Status / valor | `--ui-text-status` | 16 px | 700 |
| Title | `--ui-text-title` | 20 px | 800 |

Clases reutilizables:

- `.alento-ui-micro`
- `.alento-ui-label`
- `.alento-ui-control`
- `.alento-ui-body`
- `.alento-ui-status`
- `.alento-ui-title`

## Uso

### Micro — 10 px / 600

Usar para:

- fecha/hora secundaria;
- ayudas;
- metadatos;
- observaciones breves;
- información secundaria no crítica.

No usar texto funcional por debajo de 10 px.

### Label — 11 px / 700

Usar para:

- rótulos de campos;
- etiquetas de métricas;
- badges/estados compactos;
- pequeños encabezados en mayúscula.

### Control — 13 px / 600

Usar para:

- botones;
- inputs;
- selects;
- acciones;
- nombre principal dentro de tarjetas compactas.

### Body — 14 px / 500

Usar para:

- descripciones;
- mensajes explicativos;
- textos de lectura normal.

### Status / valor — 16 px / 700

Usar para:

- valores monetarios;
- cifras operativas;
- estados o datos que requieren lectura inmediata.

### Title — 20 px / 800

Usar para:

- títulos de módulos secundarios;
- encabezados de modal;
- títulos de sección.

Los headers hero de módulos pueden usar una escala mayor ya aprobada por su componente visual, pero no deben introducir tamaños arbitrarios nuevos.

## Pesos

- Evitar `font-black` en microtexto.
- Para labels y acciones usar 600–700.
- Reservar 800 para títulos.
- La UI debe sentirse clara y moderna, no pesada.

## Regla de implementación

No crear nuevos `text-[7px]`, `text-[8px]` o `text-[9px]` para UI funcional.

Para nuevas superficies:

1. elegir el rol tipográfico;
2. usar la clase `.alento-ui-*` correspondiente;
3. solo crear una excepción si existe una necesidad visual documentada.

La impresión térmica queda excluida porque tiene requisitos físicos distintos.

## Semántica de color

Cuando el estado represente dinero/operación:

- verde: pagado, recuperado, completado o correcto;
- ámbar/naranja: pendiente o por resolver;
- rojo: error, faltante, riesgo o acción destructiva;
- neutral: información sin estado.

No usar verde para una obligación pendiente.


## Compatibilidad heredada

Mientras existan componentes antiguos con tamaños locales, `src/app/globals.css` normaliza automáticamente:

- `7px / 8px` → Micro (10 px);
- `9px / 11px` → Label (11 px);
- `10px` → Micro (10 px);
- `12px` → Control (13 px);
- `font-black` en textos pequeños → peso 700.

La impresión térmica queda excluida.

Esta capa es de compatibilidad. Todo componente nuevo o refactorizado debe usar directamente las clases `.alento-ui-*`.


## Tarjeta canónica de producto

La tarjeta de producto del menú público es la referencia visual compartida para catálogo.

Se reutiliza en:

- menú del cliente;
- POS;
- menú administrativo.

Clases fuente:

`.alento-product-card*` en `src/app/globals.css`.

No duplicar esta estructura en componentes. Las superficies administrativas pueden superponer controles operativos, pero deben conservar la misma tarjeta base.


## Hub de Configuración

La ruta `/configuracion` funciona como un centro de accesos y no como una página continua de formularios.

Patrón:

- header compacto estándar de 116 px;
- cards de acceso para cada área real de configuración;
- una sola sección visible a la vez;
- la lógica y persistencia existentes se reutilizan, no se duplican;
- el guardado global permanece centralizado;
- cualquier nueva familia de ajustes debe agregarse primero como acceso del hub.

Secciones actuales:

- Sede;
- Domicilios;
- Repartidores;
- Clientes;
- Pagos.

No volver a apilar todas estas secciones simultáneamente en la vista principal.


### Distribución interna del Hub

Las secciones del Hub de Configuración deben aprovechar el ancho disponible según el tipo de contenido:

- **Sede:** buscador compartido de Google Places + ubicación actual a la izquierda; mapa de origen y pin editable a la derecha. No mostrar un campo de enlace de Google Maps ni un botón separado de validación manual.
- **Domicilios:** zonas y tarifas a la izquierda; mapa de cobertura a la derecha.
- **Repartidores:** operación y compensación en paneles paralelos.
- **Clientes:** controles sensibles en cards compactas, sin espacio vertical innecesario.
- **Pagos:** medios fijos como cards analíticas; solo activar/desactivar.

En desktop, los mapas pueden ser `sticky` dentro de su columna para mantener contexto mientras se editan datos.


### Búsqueda compartida de direcciones

La búsqueda de direcciones con Google Places usa el componente compartido `GoogleAddressSearch`.

Se reutiliza en:

- dirección del cliente;
- configuración de la sede.

La carga del SDK del navegador se centraliza en `src/lib/googleMapsClient.ts`.

No crear un segundo autocompletado propio para nuevas superficies. Cuando el usuario selecciona una dirección de Google deben conservarse `formattedAddress`, `placeId`, `latitude` y `longitude`. El reverse geocoding se usa únicamente al mover un pin o partir de coordenadas.


### Personalización dentro de Configuración

Personalización es una sección interna de `/configuracion`, no un módulo independiente. `/personalizacion` redirige a `/configuracion?section=personalizacion`.

Reglas:

- Configuración debe permanecer marcada como activa mientras se navega en Personalización.
- Mantener el encabezado y selector de Configuración; mostrar cuatro tarjetas dentro del panel, dos por fila en escritorio/tablet amplia y una en móvil.
- Si existen cambios sin guardar, se debe advertir antes de abandonar la página.
- Guardados explícitos e independientes: Home/Menú en su panel o modal y publicidad en su modal. Ocultar el guardado operativo global mientras Personalización está activa.
- Las acciones que restablecen una pieza visual deben requerir confirmación y describirse como **Usar imagen predeterminada**, no como eliminación destructiva.
- La API administrativa de Personalización es exclusiva para rol `ADMIN`.

Piezas configurables actuales:

- Home móvil: 1080 × 2160 px.
- Home PC: 1920 × 1080 px.
- Portada del menú: 1920 × 1080 px (16:9).

No agregar controles de personalización que no tengan un consumidor real en la experiencia pública. El antiguo `brand.logoUrl` fue retirado porque ninguna superficie lo renderizaba.


## Navegación interna en teléfono

La experiencia móvil de colaboradores debe priorizar **supervisión**, no replicar todo el menú administrativo de escritorio.

Aplica únicamente en teléfono, por debajo del breakpoint `sm` (menos de 640 px). Tablet y escritorio conservan la navegación completa según ancho y rol.

Reglas vigentes:

- la hamburguesa se ubica en el costado izquierdo del header;
- el acceso principal del teléfono lleva a la primera superficie de supervisión disponible para el rol;
- el drawer móvil muestra únicamente los módulos de supervisión que el rol realmente puede abrir;
- para `ADMIN`, el orden canónico es:
  1. Pedidos;
  2. Cocina;
  3. Caja;
  4. Usuarios y Roles;
  5. Configuración;
- no mostrar en el drawer de teléfono POS, Clientes, Menú administrativo, Cupones, Turnos, Club, Notificaciones o Métricas aunque sigan existiendo y sean accesibles desde tablet/escritorio;
- esta simplificación es de navegación, **no cambia permisos de backend ni elimina rutas**;
- el estado **Abierta/Cerrada** de la tienda no debe flotar sobre el contenido interno en teléfono: se presenta dentro del drawer lateral;
- el detalle de horarios y el control del aviso sonoro continúan disponibles desde ese estado;
- tablet (`sm` a `lg`) conserva el menú completo y el comportamiento anterior del estado de tienda;
- la experiencia pública del cliente no comparte este patrón y no debe modificarse al ajustar la navegación interna.

Implementación principal:

- `src/components/AppShell.tsx`;
- `src/components/StaffStoreStatus.tsx`.

No ampliar el menú móvil por comodidad. Si una tarea administrativa no es de supervisión rápida, debe permanecer en tablet/escritorio salvo una decisión explícita de producto.

## Estándar de calidad visual antes de aprobar una interfaz (2026-12-01)
Aplicar a cada nueva superficie administrativa y a los cambios visuales de módulos existentes. Presentar un mockup representativo de la interfaz real antes de modificar código; revisar y aprobar su alcance, sin recrear logos ni introducir navegación no autorizada. La documentación visual no reemplaza la validación del resultado en navegador.

- Jerarquía: título de sección y dato clave destacados; nombre de referencia legible, etiquetas cortas en mayúsculas y texto descriptivo en caja normal. Usar roles .alento-ui-*; evitar negrilla generalizada, microtexto y abreviaturas ambiguas.
- Organización: distinguir nombre, categoría, tipo, estado, importe/cantidad y contexto. Etiquetas de categoría mantienen el mismo color en todas las vistas de un módulo; colores de estado y texto explícito deben comunicar el significado sin depender solo del color. No confundir saldo actual con saldo histórico.
- Densidad: usar el ancho útil, cuadrículas adaptables, botones alineados, espacios consistentes y evitar altura vacía artificial. Preservar nombres, cifras, unidades y notas completas sin truncamiento ambiguo; probar valores largos y pantallas estrechas.
- Interacción: formularios modales cuando corresponda, mensajes de éxito flotantes que no desplacen contenido, errores persistentes donde se corrigen, estados de carga/vacío diferenciados, foco y cierre accesibles. Mantener validaciones, permisos y reglas de negocio compartidos.
- Entrega: revisar contraste, responsive, estados vacío/cargando/error, datos abundantes, importes y cantidades extremos, accesibilidad y acciones críticas. Revisar diff, ejecutar lint, TypeScript, tests y build disponibles; declarar expresamente lo no ejecutado. No dar por validada la UI en producción hasta comprobarla tras el despliegue manual.

### Selectores y modales de inventario
Reutilizar InventoryDialog e InventoryItemPicker. Los selectores de referencias muestran nombre, categoría, unidad y saldo, buscador, estado vacío y conversión requerida cuando aplica; conservar interacción por teclado y foco. Las acciones de editar, abrir ficha y registrar movimientos son independientes. Los formularios de alta/edición comparten campos y validaciones, y explican restricciones históricas antes de guardar.

### Preparación de Cocina
Aprovechar el ancho útil con tarjetas alineadas, pesos oficiales visibles, historial compacto y estados explícitos de borrador/lote/revertido. Acciones destructivas separadas, confirmadas y restringidas; usar InventoryDialog y las notificaciones flotantes existentes. Mantener navegación y marca reales, no recrear elementos del mockup.

### Gramajes operativos de masa
Mostrar cantidades principales legibles en G/ML, sin decimales desde una unidad, y conservar precisión de dosis pequeñas. Indicar aproximación; en revisión y detalle de lote mostrar también el consumo exacto si difiere. Mantener porcentajes y saldos con su precisión propia. Usar tarjetas de tamaños en negro/amarillo, resumen de peso en G/KG e iconografía de ingredientes; conservar el diálogo compartido y sus acciones accesibles.

## Recetas comerciales de pizza (2026-12-02)
Configuración ADMIN en Inventario > Recetas y costos > Especialidades: bases por tamaño, especialidades, adicionales y bordes, avance por tamaño, selector de insumos, cantidades en unidad base, condición por canal y etapa producción/empaque. Usa IDs del catálogo. Las masas se vinculan por diámetros oficiales 20/27/36/41 CM a las salidas de DOUGH; se requiere 1 masa correcta para confirmar la base. No se inventan cantidades. Queso, salsa y empaques se seleccionan manualmente. Especialidad hereda base y agrega ingredientes o sustituye cantidades heredadas (0 excluye), sin sustituir masa. Adicional y borde registran consumos incrementales, incluso cero con confirmación explícita. Cambiar base vuelve a borrador las especialidades confirmadas. Guardar y confirmar son exclusivamente administrativos.
GET/POST /api/inventario/recetas-pizza: SAVE y ESTIMATE. Control de revisión y bloqueos, unidad/categoría protegidas por vínculo, auditoría, costo promedio vigente por canal calculado en servidor. Costo pendiente si faltan datos. No modifica saldos, movimientos, pedidos, precios ni Caja. No activa descuentos ni reservas. Bebidas conservan comportamiento vigente. Mitades, combos, Arma Tu Pizza, consumo real por estado, mermas y costos históricos requieren fase posterior aprobada. Migración aditiva 20261202040000_inventory_pizza_recipes, sin backfill ni variables nuevas. Validar lint, typecheck, test, build, migración, permisos, concurrencia, condiciones, costos y responsive antes de desplegar. Ver docs/INVENTORY.md.

## Recetas comerciales unificadas y acompañantes
- Recetas comerciales reemplaza el nombre Especialidades; editor de insumos/cantidad/unidad y costo único, sin selector de canal ni etapa. Todas las líneas nuevas tienen condición ALL y etapa derivada en servidor por categoría Empaques/Producción. Las unidades provienen de inventario. No cambia el consumo de bebidas.
- SIDE identifica una porción de producto STANDARD activo de Antojos mediante productId, sizeId=0; sin herencia de base de pizza. Admite masas elaboradas en su unidad entera o insumos de preparación ya existentes; no presupone cantidades ni fracciona bolas. Palitos con queso y Canelones se obtienen del catálogo, sin duplicarlos. Si existen variantes activas se bloquea su guardado hasta definir recetas por variante. Una receta SIDE confirmada requiere al menos un insumo. No crea referencias ni modifica catálogo.
- Las condiciones antiguas se conservan almacenadas hasta aceptar explícitamente la unificación en el editor. Se muestra qué líneas requieren revisión, no se presentan como confirmadas, y se bloquea la confirmación de especialidades cuya base requiera revisión. Al guardar una base se invalidan sus especialidades como antes. El estimado unifica cantidades para todos los canales pero no ofrece total definitivo si quedan condiciones antiguas por revisar. Sin backfill de recetas. Migración 20261202050000_inventory_side_recipes solo amplía restricciones CHECK de identidad/tipo; no reescribe registros.
- Configuración administrativa sin reservas, descuentos de stock, cambios de pedidos, precios o Caja. Verificar Quality CI del commit exacto, incluyendo migración, lint, TypeScript, tests y build, antes de EasyPanel. Pruebas de identidad SIDE, unidades, masas y condiciones históricas añadidas.

### Separación de Inventario y Cocina (2026-12-02)
ProductionWorkspace conserva una sola implementación. Inventario > Recetas y costos > Preparaciones muestra únicamente CONFIGURAR para ADMIN, con botones de ancho completo e historial de lotes en filas; no muestra REGISTRAR LOTE ni IR A COCINA. Cocina > Preparación muestra únicamente REGISTRAR LOTE (ADN/salsa) o NUEVA PREPARACIÓN (masa), incluso para ADMIN. Los diálogos también se condicionan al contexto. Historial, consulta de costos por permiso y reversión administrativa existente permanecen en Inventario; Cocina conserva borradores, pesos oficiales y registro de producción. Cambio de interfaz, no de permisos de API: CONFIGURE/REVERSE siguen reservados a ADMIN, PREVIEW/POST a ADMIN/KITCHEN. Sin migración ni cambios de fórmula, costos, movimientos o descuento automático. Validar ambos módulos con ADMIN y Cocina y Quality CI antes de desplegar.

### Navegación unificada de Recetas y costos
Una barra en ProductionWorkspace: PREPARACIONES, BASES POR TAMAÑO, ESPECIALIDADES, BORDES, ACOMPAÑANTES, ADICIONALES, BEBIDAS, en ese orden. InventoryPizzaRecipes recibe el tipo desde el contenedor; elimina el segundo menú y encabezado redundante, conserva el editor compartido, selección de tamaño/producto, costos, estados y selector de inventario. El avance de la sección y número de referencias propias seleccionadas se muestran junto al título de la receta, con actualización accesible; acciones de guardado y revisión en una franja compacta. Las unidades son de solo lectura. Cambiar de pestaña de recetas exige confirmar descarte si hay cambios sin guardar; se bloquea durante guardado/cálculo. Al cambiar de sección se reinicia la selección de tamaño/producto, no los datos persistidos. Bebidas reutiliza la vinculación existente; Cocina no muestra esta navegación. Sin cambios de API, base de datos, fórmulas, costos ni activación de descuentos. Validar navegación, descarte/cancelación, estados, responsive y Quality CI antes de EasyPanel.

### Tarjetas de especialidades por tamaño
En Recetas y costos > Especialidades, el selector se reemplaza por tarjetas compactas (hasta cuatro por fila), con imágenes vigentes del catálogo e icono de pizza como alternativa, selección roja y estados por tamaño: Pendiente, Borrador, Por revisar o Configurada. Se conserva el selector de tamaño, el editor de ingredientes y el costo estimado. Se usa el orden persistente Product.sortOrder del menú (nombre e ID como desempate), sin lista fija; los nombres e IDs comerciales no se modifican. El orden original del catálogo coincide con Chicharrona, Hawaiana Clásica, Napolitana, Pollo & Champiñón, Fiesta Pepperoni, Tropical, Carnes Tradicional, Criolla Tradicional, Hawaiana Chick, La Paisa, Vegetariana y Mexicana Especial. El progreso excluye recetas que necesitan revisión de su base o condiciones. Las tarjetas reutilizan la protección de cambios sin guardar y el bloqueo durante operaciones. GET de recetas añade imageUrl y orden de catálogo; no cambia guardado, valoración, base de datos, permisos ni consumo. Pruebas de estados añadidas. Verificar Quality CI, orden real del menú y responsive antes de desplegar.

### Base protegida y editor de sabor (2026-12-02)
Las cantidades comunes solo se editan en Bases por tamaño. Las especialidades muestran base heredada compacta de solo lectura y solo admiten líneas ADD de Ingredientes o Preparaciones culinarias no heredadas, excluyendo masas, empaques, suministros y demás categorías. Se comparte el filtro entre editor y readPizzaRecipeLines; SAVE y ESTIMATE rechazan sustituciones y duplicaciones de la base aun desde clientes antiguos. Los lectores conservan soporte REPLACE histórico, pero no se permite guardarlo de nuevo. Recetas anteriores incompatibles aparecen Por revisar, con filas originales visibles y retirada explícita antes de guardar (auditoría before/after existente); no se reescriben registros automáticamente. Cambiar base sigue invalidando confirmación de especialidades. Editor más compacto, masa correcta fija, unidad de solo lectura, panel de costo con subtotales base/sabor calculados en servidor y detalle desplegable. Costos sin valoración o base sin confirmar quedan pendientes según corresponda. No se modifican cantidades guardadas, permisos, catálogo, stock, precios, Caja, ni fórmulas; sin migraciones ni descuentos nuevos. Validar Quality CI, conflicto histórico, cantidades heredadas protegidas, selector, costos y responsive antes del despliegue.

### Valoración financiera en Existencias
El resumen global solo aparece en EXISTENCIAS, debajo de navegación. Capital conocido al costo promedio, desglose por categorías reales (Aseo y Otros insumos independientes para filtrar), cobertura sobre referencias de saldo positivo, pendientes de valoración, agotados/negativos, y costo estimado para llegar al mínimo. La reposición usa exclusivamente costo promedio disponible, incluye preparaciones como costo de producción y no inventa precio de compra para agotados/negativos; es parcial o pendiente si faltan costos. Categorías y tarjeta total filtran existencias, no alteran el universo del resumen. Cada tarjeta muestra costo por unidad base y valor de saldo. Se conservan iconos, categorías, unidades, botones y trazabilidad; Compras conserva su propio saldo por pagar. GET /api/inventario?valuation=1 incorpora valoración y resumen opcionales; lectura de saldos y costos en snapshot RepeatableRead, por lotes de hasta 100 referencias positivas, reutiliza el mismo motor y selección de movimientos que la ficha individual; si falla, conserva operación de inventario y reporta incidente, sin mostrar ceros ficticios. Actualiza al volver a Existencias, al guardar movimientos/costos y con Actualizar; no es un stream en tiempo real. Sin escrituras nuevas, migración, cambios de permisos ni consumo de pizzas. Pruebas del resumen y validación CI obligatoria antes de EasyPanel.

### Ajuste visual del panel financiero de Existencias
Se mantiene InventoryFinancialSummary como componente único y solo visible en Existencias. Capital en inventario en tarjeta oscura con cifra protagonista, estado corto (Valor parcial/Valor conocido/Sin valoración), categorías con iconos, importes y participación porcentual del capital conocido; se conservan avisos de costos pendientes y saldos negativos. Los cuatro indicadores inferiores usan tarjetas compactas: Cobertura, Sin valorar, Reposición mínima y Agotados. Reposición parcial sigue identificada; las explicaciones extensas pasan a ayudas contextuales. Se reutilizan roles alento-ui-hero-title, alento-ui-metric y tipografía operativa. Se conservan filtros, actualización, estados de carga/error, formato COP, cálculos y API. No se cambian datos, movimientos, permisos, inventario ni Caja; sin migraciones nuevas. Verificar Quality CI y responsive antes de desplegar.

### Reclasificación de insumos con historial
EDIT separa categoría y unidad. GET devuelve categoryOptions calculadas con la misma política usada por el servidor bajo los bloqueos existentes de recetas, bebidas e insumo. Una referencia ordinaria con historial puede reclasificarse entre categorías compatibles; referencias vinculadas a bebidas o resultados de producción quedan protegidas. Entrar/salir de Bebidas o Preparaciones requiere referencia sin saldo, historial ni vínculo; insumos de producción solo admiten categorías de materia prima compatibles y especialidades solo ingredientes culinarios. Las recetas comerciales vinculadas conservan ID, cantidades, unidad, condición, modo y confirmación: se actualiza únicamente la etapa derivada de la categoría para esa referencia y se incrementa la revisión para proteger ediciones concurrentes. Cada ajuste de receta y categoría tiene auditoría antes/después dentro de la misma transacción. No se cambian compras, saldos, costos, Caja ni movimientos históricos. El editor habilita las categorías compatibles de forma independiente, muestra origen/destino y mantiene el aviso breve de unidad protegida. La recarga existente actualiza el resumen financiero. Sin migraciones ni cambios en descuentos. Validar CI, reclasificación Suministros→Empaques, restricciones y estados de recetas antes de desplegar.

### Tarjetas de Bordes por tamaño
Recetas y costos > Bordes reutiliza la grilla de Especialidades, con hasta cinco tarjetas por fila en escritorio y adaptación responsive. Conserva el orden sortOrder del catálogo y el filtro vigente de bordes activos con precio para el tamaño seleccionado, sin duplicar catálogo. Cada tarjeta muestra estado real de la receta (Pendiente, Borrador, Por revisar o Configurada), selección roja, icono de borde y progreso por tamaño. Se elimina únicamente el desplegable de Bordes; Adicionales conserva su selector. El editor mantiene cantidades, guardado, cálculo, revisión de condiciones y protección de cambios sin guardar. La sección Insumos del borde tiene estado vacío explícito; el borde tradicional puede confirmarse sin insumos si no requiere consumo adicional, conforme a la validación existente. Sin cambios de API, datos, reglas de consumo ni migraciones. Se conservan los selectores de tamaño originales; iconos vectoriales sin fotografías inventadas. Validar CI y responsive antes de EasyPanel.

### Memoria de navegación y filtros de Inventario
Las preferencias de presentación se conservan en el navegador (`alento:inventory:preferences:v1:*`) mediante `useInventoryPreference` y validación en `inventoryPreferences`. Un tamaño compartido entre Bases, Especialidades, Bordes y Adicionales; producto seleccionado independiente por sección (incluye Acompañantes), última sección de Recetas y costos, categoría y búsqueda de Existencias. Guardar, recargar y volver al módulo no reinicia preferencias. Si una referencia ya no está disponible, se muestra la primera opción válida sin sobrescribir la preferencia original; Bordes avisa de la sustitución temporal. El formulario Nuevo insumo preselecciona la categoría filtrada, pero permite modificarla; editar conserva la categoría del insumo. Guardar no limpia categoría ni búsqueda. Los filtros se combinan incluso al seleccionar una tarjeta financiera. Se mantiene la pantalla principal de Inventario en Existencias al entrar; dentro de Recetas se recupera la última sección. Cocina no restaura pestañas administrativas. Se protege el borrador al cambiar sección/tamaño/producto o salir de Recetas, y se bloquean cambios de navegación durante guardado/cálculo. Solo se guardan IDs, categoría, búsqueda y pestaña, nunca cantidades o recetas. Almacenamiento bloqueado utiliza memoria temporal. No se modifican API, base de datos, costos, Caja ni reglas de inventario. Estándar UX: mantener filtros y selección tras mutaciones y recargas, validar contra catálogo vigente y conservar protección de cambios no guardados. Validar Quality CI y probar navegación real antes de EasyPanel.

### Formato numérico operativo de inventario (2026-12-03)
`inventoryPresentation.ts` centraliza la presentación es-CO: cantidades desde una unidad y valores COP redondeados al entero más cercano, cantidades no nulas inferiores a uno conservan hasta tres decimales y costos unitarios menores a un peso conservan precisión para no aparentar cero; importes totales no nulos inferiores a un peso se muestran como inferiores a uno. Porcentajes conservan formato previo. Existencias, resumen financiero, historial, ficha, recetas, lotes, selectores, bebidas y resúmenes de movimientos comparten el formato. Campos editables, cálculos, persistencia, cantidades de confirmación y detalle exacto de gramajes de masa conservan precisión. doughPresentation reexporta el formato compartido por compatibilidad. Sin cambios de API, migración, compras, Caja o descuento automático. Pruebas unitarias de formato y validación Quality CI y revisión visual pendientes antes de EasyPanel.

### Presentación de costos operativos en Caja (2026-12-05)
CashOperatingCosts usa encabezado de sección, tarjetas hermanas de inventario y nómina en paralelo en escritorio amplio y apiladas en pantallas menores, con métricas alineadas, accesos a modales y barras acotadas a 100% sin ocultar porcentajes reales superiores. Resumen operacional claro, fondo suave, divisores y margen parcial destacado con semántica rojo/verde y porcentaje separado. Conserva advertencia de costeo parcial, filtros, modales y cifras; no modifica tarjetas de flujo de efectivo, API, persistencia, permisos, ni fórmulas. Validar CI y visual responsive antes de desplegar.

### Gastos fijos prorrateados en Caja (2026-12-05)
Se retira el encabezado de costos operativos y se incorpora tercera tarjeta azul, detalle inferior y modal de gastos fijos. Fuente única `fixedOperatingCosts.ts`: arriendo 36666, amasadora 19571, procesadora 16714, agua 2333, gas 4333, internet 2333, luz 16666 COP/día. Total 98616; días calendario inclusivos del rango de resumen, incluso sin ventas. Importes mensuales de referencia no son base del prorrateo. Margen parcial = ventas - inventario estimado - nómina bruta - fijos prorrateados; si falta valoración, margen pendiente. Porcentaje sin ventas no disponible. Presupuesto fijo aprobado en código, no editable todavía; aplica al rango consultado sin versionado histórico. No sumar salidas reales de Caja al indicador ni generar pagos, migraciones o mutaciones. Pruebas de rango y total añadidas; validar CI y responsive antes de desplegar.

### Compactación de tarjetas operativas de Caja (2026-12-05)
Tres tarjetas hermanas con encabezados compactos, botón uniforme Ver detalle con nombre accesible, sin fecha redundante en Consumo de inventario (se conserva en el modal y filtro general). Importes con escala alento-ui-title y sin salto entre símbolo y cifra; barras se reubican en segunda fila cuando falta ancho. Resumen y detalle fijo reducen espacios. Solo presentación, sin cambios de fórmulas, períodos, movimientos, API o persistencia. Validar CI y revisar anchos de escritorio/tableta/móvil.

### Simplificación del resumen de Caja (2026-12-05)
Se retiran únicamente los bloques inferiores redundantes Reinversión del período y Detalle de gastos fijos. Permanecen las cuatro tarjetas informativas y el resumen operacional; los respectivos botones Ver detalle conservan los modales completos de compras, pagos y gastos fijos. Sin cambios en API, cálculos, períodos, permisos, movimientos de Caja o persistencia. Validar Quality CI y revisión visual después de desplegar.

### Simplificación de indicadores de Caja (2026-12-05)
Por aprobación del usuario se retira la tarjeta Inventario adquirido y su modal de Caja > Resumen. Se distribuyen las tres tarjetas restantes (consumo, nómina y gastos fijos) en columnas iguales en escritorio y apiladas en pantallas menores. Se conserva el resumen operacional, sus fórmulas y los modales restantes. La API y el reporte de adquisiciones se conservan por compatibilidad; compras y pagos siguen disponibles en Inventario y Caja > Salidas. No se alteran registros, movimientos ni descuentos de inventario. La conciliación retroactiva de especialidades sigue pendiente, fuera de este cambio visual.

### Automatizaciones WhatsApp n8n exclusivas — 2026-12-08
Rama feat/n8n-whatsapp-automations. Siete webhooks por configuración AppSetting existente; los registros legacy conservan imágenes pero requieren guardar URL y activar explícitamente tras despliegue. Sin fallback Chatwoot. N8N_WEBHOOK_SECRET (mínimo 32), opcional N8N_ALLOWED_ORIGIN (por defecto https://app-alento-n8n.ofjkyi.easypanel.host); HTTPS /webhook/ sin redirecciones. Variables piloto N8N_ORDER_CREATED_ENABLED y N8N_ORDER_CREATED_WEBHOOK_URL quedan obsoletas. n8n administra nombres, idioma, botones y variables. Prueba ADMIN con teléfono autorizado, datos ficticios, enlaces deliberadamente inválidos; aceptación no equivale a entrega. Registro persistente AppSetting por evento y último intento; sin reintentos ambiguos, conservar imágenes anteriores para entregas tardías. Google review: 60 minutos, primera compra, estado COMPLETED, cola existente sin restablecer trabajos, sin reintentos ambiguos. El programador interno de Alentó consulta la cola cada minuto; no necesita Schedule Trigger de n8n ni endpoint externo. La propuesta inicial de bloqueo interno queda revocada: Alentó solo dispara webhooks y la gestión del envío reside en n8n; Push no interviene. No se cambian campañas o Push, ni infraestructura ni pedidos reales. Pendientes aprobación V3, pruebas integrales de siete plantillas, CI y revisión de PR. No fusionar ni desplegar sin autorización.

### Automatizaciones WhatsApp — contrato n8n (2026-12-08)
Ver docs/HANDOFF.md y docs/DEPLOYMENT.md (PR #23) como referencia vigente de los siete eventos, configuración, pruebas y corte. No hay integración directa Chatwoot ni dependencia de plantillas/versiones Meta o de consentimiento comercial interno en el despachador de eventos. La reseña conserva 60 minutos tras el cierre de la primera compra. Push PWA, OTP y campañas en borrador son independientes. Notifier legacy se conserva hasta retiro posterior autorizado. CI de la revisión pendiente; no desplegado.

**Actualización PR #23 (2026-12-08):** Alentó App programa y ejecuta internamente las reseñas de primera compra a los 60 minutos del cierre; n8n únicamente recibe el webhook. Ver contrato vigente en docs/HANDOFF.md y docs/DEPLOYMENT.md. No se requiere disparador periódico externo. CI de revisión pendiente, no desplegado.

### Panel compacto de automatizaciones WhatsApp — 2026-12-08
Rediseño aprobado de /notificaciones (solo pestaña Automatizaciones WhatsApp y encabezado/navegación compartidos). Lista compacta de siete eventos a ancho disponible, métricas derivadas de los estados persistidos, iconos, ruta de webhook, último resultado y fecha local; no confundir confirmación de n8n con entrega de WhatsApp. Interruptores con confirmación y misma API PATCH por evento; cuando faltan datos se abre la configuración sin activar. Modal centrado responsive con encabezado y pie fijos, scroll interno, foco nativo, advertencia de cambios sin guardar, copia de URL, imagen sin recorte y prueba con número autorizado. La carga de imagen conserva su guardado inmediato y desactivación existente, advertidos antes de confirmar; la prueba requiere URL guardada e imagen cuando aplica y funciona en estado inactivo. No se modifican APIs, Prisma, estados existentes, n8n, tiempos de reseña, Push PWA ni componentes de campañas. Pruebas unitarias de conteos, estado, validación de controles y URL histórica; Quality CI y comprobación visual real pendientes. Base main fef2987 (PR #23, Quality CI #464 aprobado); despliegue de esa base reportado por usuario mediante pruebas. Rama ui/whatsapp-automation-dashboard; no fusionar/desplegar sin autorización. Sin nuevas variables ni migraciones.

### Encabezado unificado de automatizaciones WhatsApp
Ajuste visual aprobado sobre main 21a90ee (PR #24 fusionado; Quality CI #466 aprobado; usuario verificó la visual en producción mediante captura). Se reemplazan las tres tarjetas métricas y el encabezado independiente por una tarjeta única: título, proveedor n8n, iconos de total/activas/inactivas y barra accesible del porcentaje habilitado, calculado a partir de la configuración real. En móvil se apilan los iconos de indicadores; no se muestran cifras falsas durante carga/error ni porcentaje sin automatizaciones. Encabezado de columnas oscuro, solo escritorio, sin modificar las tarjetas de eventos ni el modal. No cambia ninguna API, configuración, imagen, activación, evento, programación de reseñas, n8n, Push o campañas. Se añade prueba unitaria de porcentaje completo, parcial, cero y conjunto vacío. Rama ui/notification-summary-header, CI y comprobación visual real pendientes al registrar el cambio; sin fusión ni despliegue. Sin cambios de infraestructura, variables ni migraciones.

### Compra asistida móvil: mitades de combo

Una lista de ingredientes por paso, indicador visual de mitad activa, resumen de primera mitad en segunda, CTA Siguiente mitad y retorno al inicio del contenido. Mantiene escala alento-ui y diseño oscuro de compra asistida; POS sin cambios.

### Indicador de pizza dividida y paneles de mitades

PizzaHalfIndicator y PizzaHalfGlyph son la referencia visual compartida: mitad 1 roja, mitad 2 azul, inactiva gris; POS muestra las dos activas y web una activa por paso. pizzaHalfPresentation comparte tonos y clases del selector. POS Arma Tu Pizza usa dos paneles hermanos con contadores, filtro común y tarjetas compactas; en móvil los paneles se apilan. Cocina usa el glifo compacto en etiqueta de modalidad, sin modificar colores de familias.

### Patrón de compra asistida pública

Referencia visual para futuras configuraciones públicas: PublicPurchaseHeader, clases de CTA y pie compartidas, pizzaIngredientPanelClass y pizzaIngredientChoiceClass en pizzaHalfPresentation.ts. Se reutiliza en combos y Arma Tu Pizza sin compartir reglas comerciales distintas; el gráfico de mitad activa sigue en PizzaHalfIndicator. Aplicar gradualmente en nuevos cambios aprobados, no rediseñar globalmente sin alcance específico.


## Compra guiada pública — estándar aprobado 2026-12-13

Todas las familias configurables comparten `PublicPurchaseHeader`, `PublicPurchaseControls.tsx` (tarjetas Choice, secciones Optional y Footer), `publicPurchaseShellClass` y presentación de mitades. Sin encabezado «Compra asistida», porcentajes, campos pendientes ni resúmenes repetidos; solo nombre de producto, paso si hay más de uno, título de decisión y ayuda necesaria. Identidad negro/rojo/blanco; segunda mitad azul como señal adicional; selección confirmada también por ✓ y aria-pressed, áreas táctiles de mínimo 48 px, texto funcional legible, fotos de catálogo completas, precio y CTA fijo con safe area, contenido desplazable. Sin añadir antes de completar selección requerida; indicar qué falta y ofrecer regreso. Precio del estimador vigente, Total cuando configurado, Desde si es estimación de combo, Precio actual al armar la pizza. Opciones adicionales y nota existente desplegables; no imponer revisión extra. En escritorio misma jerarquía y grillas responsive. No agregar un nuevo modal a cada producto: las nuevas variantes de catálogo deben heredar esta presentación. Ver MENU.md y AGENTS.md. Validar en móvil/PWA (320–390 px), tablet, escritorio, teclado y lector de pantalla antes de declarar cierre.


### Refinamiento visual oficial de compra guiada — 2026-12-13

Aprobado el mockup con tarjetas de producto más grandes y desplegables rojos, para **toda** la compra guiada pública, no solo el Combo Navideño. PublicPurchaseChoice usa área de imagen cuadrada 1:1 a todo el ancho con object-contain, sin modificar ni recortar los archivos del catálogo; opciones textuales permanecen compactas. Mantener grillas responsive existentes, borde seleccionado, check y color azul para segunda mitad. PublicPurchaseOptional unifica Borde, Ingredientes extra, Agregar una nota y Ver mi elección mediante barra roja oscura, icono semántico, texto blanco, valor visible cuando corresponde y chevron que rota al abrir. Contenido abierto oscuro, foco de teclado visible, respeto a movimiento reducido y detalles nativos; no se agrega paso ni opción comercial. El CTA principal conserva su jerarquía y pie existente. No replicar logo, marcas de bebidas o controles ajenos al producto que aparezcan en la simulación; usar catálogo real. Este refinamiento sustituye el formato gris anterior de desplegables.


### Carrito público — tarjetas estructuradas (2026-12-13)

Patrón aprobado: PublicCartLine, fotografía cuadrada de catálogo sin recorte, nombre y tamaño/borde/forma en cabecera, detalles a ancho completo, precio de línea al pie. Mitad 1 usa rojo, mitad 2 azul, ambas con etiqueta explícita; columnas a partir de 360 px y apilado en ancho menor. Ingredientes completos sin truncar; bloques independientes de pizza, acompañante, bebida y otros grupos; notas visibles. Productos simples mantienen tarjeta compacta con detalle histórico cuando existe. Botón eliminar y controles de cantidad conservan sus acciones, áreas táctiles de 48 px, foco visible; precio sin cambios. No introducir editores, pasos de checkout ni cambios en resumen/upsell como parte de este patrón. Reutilizar al añadir tipos de productos. Validar 320/390 px y escritorio, nombres largos y estados sin imagen.


### Carrito público — contador compacto de ingredientes (2026-12-13)

Refinamiento aprobado: número de ingredientes destacado en el extremo derecho del bloque, 32 px de alto y ancho mínimo 32 px, texto blanco con escala alento-ui-title, rojo en pizza completa/primera mitad/extras, azul en segunda mitad. Etiqueta clara de ingredientes, texto continuo sin truncar, márgenes compactos; acompañante, bebida y demás grupos en filas sencillas. Conserva el precio y controles de 48 px. Apilado en ancho menor de 360 px. Contador informativo, no botón; texto accesible para lectores de pantalla. No repetir cantidad ni sumar mitades en un total ambiguo. Mantener el patrón para futuras pizzas de ingredientes. Sin conteos inventados si no hay información estructurada.


### Sistema integral de configuración — variante POS (2026-12-13)

Mockups aprobados de tema claro con encabezado oscuro/acento rojo, misma familia de tarjetas, imágenes 1:1 contenidas cuando hay opciones de producto, selección por check y color (rojo primera mitad y azul segunda), secciones fijas claras sin flechas, paneles de mitades fijos con resumen y conteo, pie fijo de precio/acción. Usar PublicPurchaseControls y PublicPurchaseHeader con theme light; OperatorPurchaseShell y OperatorPurchaseSection establecen contenedor común. No trasladar el wizard del cliente al POS: todas las decisiones necesarias en una pantalla desplazable; dos mitades en paralelo desde md, apiladas en pantallas angostas. Orden fijo: tamaño, borde si corresponde, forma/ingredientes/sabores y grupos de combo, notas admitidas al final. Todas las secciones visibles; sin gráfico explicativo de pizza completa/mitades en POS. Mantener imágenes de opciones reales de catálogo. Acciones táctiles 48 px, foco visible, nombres sin truncar y escalas alento-ui. Precio estimado si el builder no acepta la configuración, Total al estar válida, acción deshabilitada con explicación. Se conserva variante oscura del cliente. Evitar selectores CSS antiguos por z-50/alento-card; el nuevo shell se aísla mediante sus propias clases. Este estándar sustituye la presentación anterior de configuradores activos del POS, no la de otros módulos. Validar 320/390 px, tablet y escritorio.


### Tarjeta integral cliente/POS — 2026-12-13

PublicCartLine comparte estructura, fotografía cuadrada, tamaño/borde/forma, mitades rojo/azul, contadores, grupos y notas. Tema oscuro público sin cambios de acciones; tema claro POS compacto con miniatura 48 px, margen interior 8 px, contadores 26 px, precio rojo, botón Editar explícito a la derecha y controles de cantidad existentes. Controles de acción de 48 px por defecto y altura de 32 px con puntero fino; reducir márgenes y etiquetas redundantes sin truncar ingredientes ni ocultar notas. Se conserva texto accesible del contador. Tema oscuro sin cambios. Las mitades responden al ancho real disponible del panel mediante grid auto-fit; apilan cuando no caben. No truncar ingredientes. Mantener resumen/checkout actual. En configuradores POS, toda opción de producto con imagen usa Choice con media 1:1, incluso acompañante único.


### Alertas de voz de Cocina (2026-12-13)

Campana/volumen de cabecera reutiliza estado activo y abre diálogo claro con encabezado oscuro/acento rojo, selector de tres modos, volumen, botón Probar anuncio y acción de activar/desactivar. Radio accesible, controles de 48 px, feedback de voz/Push y texto visible; no añadir ruido a tarjetas de producción. El modo tradicional se conserva por defecto. Probar audio no crea pedidos. Ver KITCHEN.md.


### Personalización de voz de Cocina (2026-12-13)

Diálogo de campana mantiene estado, modos anteriores y añade modo personalizado. Secciones de personal de mesa fría, contenido, voz, timbre y volumen, vista previa oscura y prueba. Directorio con estado de carga/error, voces reales locales (no nombres ficticios), controles accesibles de 48 px, grilla de dos columnas para contenido, scroll de diálogo. Ocultar ajustes de voz en modo tradicional, mantener intensidad y volumen. Preferencias locales por dispositivo; no agregar controles a tarjetas de producción. Ver KITCHEN.md.


### Pantalla cliente 16:9 (2026-12-14)

Superficie de señalización a distancia independiente de la UI operativa: tipografía fluida y códigos de pedido grandes, fondo oscuro, preparación ámbar, horneando rojo, listo verde con texto e iconos (no depender del color). Tres columnas en horizontal, apiladas en móvil; promociones 16:9 sin recortar en pantalla completa. Sin controles administrativos visibles en publicidad; controles discretos de salida/pantalla completa. Mockups aprobados como referencia, no capturas reales; usar la identidad Alentó, no la marca simulada del mockup. Administración conserva escala alento-ui. Ver KITCHEN.md.


Publicidad original (2026-12-14): tarjetas muestran nombre, formato, resolución, tamaño y estado original/histórico, aviso 16:9; pantalla completa usa `object-contain`, no recorta ni deforma, precarga archivo antes de cambiar. Ver KITCHEN.md.


### Acciones del encabezado de Cocina (2026-12-14)

`.alento-ui-kitchen-action`: geometría compartida 44×44 móvil y 56×56 escritorio, radio 12/16, iconos 20/22, separación uniforme, foco visible. Pantalla, alertas, anticipación y preparaciones solo iconos con nombre accesible; indicador de cantidad alineado, no interactivo. Mantener estados de alertas y acción de preparaciones en rojo; no duplicar controles ni cambiar sus funciones. Ver KITCHEN.md.


### Personalización compacta (2026-12-14)

Previews contenidas y altura limitada; portada con detalles laterales en escritorio, apilados en móvil; galería de publicidad con miniatura 16:9, metadatos y acciones sin recorte, estados/borradores explícitos y guardados independientes. Reutilizar `.alento-ui-personalization-*` y escala Alentó. Ver CONFIGURATION.md.


### Personalización: tarjetas y modales (2026-12-14)

Sustituye la presentación vertical de secciones de la iteración anterior: cuadrícula compacta de cuatro tarjetas, miniaturas contenidas, estado y tipografía operativa. Edición contextual en diálogo nativo centrado y responsive, con scroll interno, foco, Escape, cierre explícito y borradores persistentes durante la visita. Home/Menú comparten guardado; publicidad independiente y original. Ver CONFIGURATION.md.


La integración de 2026-12-14 sustituye la pantalla independiente: usar `PersonalizationPanel` con tarjetas amplias, dos columnas desde md y modales existentes. Ver CONFIGURATION.md.


Personalización pública (2026-12-15): conservar cuadrícula de dos tarjetas y modales existentes. Miniatura optimizada, vista original ADMIN, metadatos formato/resolución/peso y aviso de proporción. La web sirve derivados proporcionales según viewport y conserva comportamiento visual público anterior. Ver CONFIGURATION.md.


### Avisos flotantes operativos (2026-12-15)

`ToastProvider` + `useToast`, estilos `.alento-ui-toast*`: avisos no bloqueantes de resultado, arriba a la derecha y ancho adaptable en móvil; éxito 4 s, advertencia 5 s, error 8 s, cierre manual, pausa cursor/foco, aria-alert/status y reducción de movimiento. En modal nativo, el toast usa portal dentro del diálogo y popover manual; no se deben duplicar banners persistentes. Mantener estados de carga fallida, borradores, datos desactualizados y confirmaciones sensibles como contexto; no convertir confirmaciones en avisos temporales. Cerrar editor únicamente después de confirmar guardado, nunca ante fallo. Adoptado inicialmente en Configuración y Personalización; extensión a otros módulos requiere alcance aprobado. Ver CONFIGURATION.md.
