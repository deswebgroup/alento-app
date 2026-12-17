# Menú administrativo

Estado: **CERRADO PARA LA ETAPA OPERATIVA ACTUAL**

Ruta: `/interno/menu`

Este documento es la referencia canónica del catálogo administrativo de Alentó App. Debe permitir que una persona o una IA reconstruya el módulo sin depender del historial de conversaciones.

## Objetivo

Menú administra la estructura comercial que consume el Punto de venta:

- categorías;
- productos;
- orden visual;
- imágenes;
- precios base;
- estados de disponibilidad;
- visibilidad en POS;
- destacados;
- combos configurables.

El módulo no crea pedidos. Su responsabilidad es definir y mantener el catálogo que luego consume `GET /api/catalog`.

## Arquitectura general

Flujo principal:

```text
/interno/menu
→ GET /api/menu-admin
→ Category + Product + reglas de combo + tamaños
→ administración visual
→ PATCH/POST/DELETE /api/menu-admin
→ PostgreSQL
→ GET /api/catalog
→ POS
```

La administración y el catálogo del POS comparten las mismas entidades de Prisma. No mantener un catálogo paralelo.

## Modelos principales

### Category

Campos relevantes:

- `id`;
- `name`;
- `slug`;
- `active`;
- `visibleInPos`;
- `sortOrder`;
- relación `products`.

Regla crítica:

**el nombre visible y el slug interno tienen responsabilidades distintas.**

Renombrar una categoría actualiza `Category.name`, pero **no cambia `Category.slug`**.

Esto permite, por ejemplo, cambiar el nombre visible de una categoría base sin romper reglas internas que todavía dependen de su slug.

Los productos no almacenan una copia del nombre de la categoría. Están vinculados mediante `Product.categoryId`, por lo que automáticamente heredan el nuevo nombre visible de la categoría en las interfaces que consultan esa relación.

### Product

Campos relevantes:

- `id`;
- `categoryId`;
- `name`;
- `description`;
- `imageUrl`;
- `imageUrl2`;
- `type`;
- `basePrice`;
- `comboDiscount`;
- `active`;
- `visibleInPos`;
- `featured`;
- `sortOrder`.

### IngredientGroup

Las subcategorías de ingredientes se almacenan en `IngredientGroup`:

- `id`;
- `name`;
- `slug`;
- `active`;
- `sortOrder`;
- relación `products`.

`Product.ingredientGroupId` es opcional y solo se usa para productos `MODIFIER` de la categoría `ingredientes`.

Grupos base cargados automáticamente:

- Carnes y Embutidos;
- Verduras, Vegetales y Legumbres;
- Frutas;
- Otros.

El administrador permite crear y renombrar grupos adicionales. Los ingredientes nuevos pueden asignarse a cualquiera de los grupos activos.

El configurador de Arma Tu Pizza no contiene una lista fija de 21 ingredientes: consume los `MODIFIER` activos del catálogo. Por tanto, crear o desactivar ingredientes modifica automáticamente la selección disponible sin cambios de código.

El primer despliegue ejecuta `scripts/backfill-ingredient-groups.js`, que asigna por nombre los ingredientes existentes que todavía no tengan grupo y registra `AppSetting.key = "catalog.ingredientGroupsBackfilledV1"`. Después de esa primera ejecución el backfill no vuelve a clasificar ingredientes, por lo que una asignación o desasignación manual queda bajo control del administrador.

### ProductImage

Las imágenes cargadas desde Alentó se almacenan en `ProductImage`:

- `id`;
- `productId`;
- `slot` (`MAIN` o `SECONDARY`);
- `filename`;
- `contentType`;
- `data` (`Bytes`);
- `sizeBytes`;
- `createdAt`.

`Product.storedImages` mantiene la relación y usa `onDelete: Cascade` para no dejar binarios huérfanos cuando un producto se elimina.

`imageUrl` e `imageUrl2` siguen siendo los campos consumidos por el catálogo/POS; cuando la imagen es interna apuntan a `/api/product-images/[id]`.

## Tipos de producto vigentes

El enum de Prisma actual es:

```text
STANDARD
PIZZA_SINGLE
PIZZA_TWO_FLAVORS
PIZZA_CUSTOM
COMBO
MODIFIER
INTERNAL
```

Estos tipos son **internos y estructurales**. No confundirlos con categorías visibles.

Ejemplos:

- una categoría personalizada nueva no crea un nuevo `ProductType`;
- sus productos nuevos se crean actualmente como `STANDARD`;
- la categoría `pizzas` crea `PIZZA_SINGLE`;
- `ingredientes` crea `MODIFIER`;
- los combos usan `COMBO`;
- la pizza especial de dos sabores usa `PIZZA_TWO_FLAVORS`;
- **Arma Tu Pizza** usa `PIZZA_CUSTOM`.

## Categorías base

Los slugs base protegidos son:

- `destacados`;
- `pizzas`;
- `antojos`;
- `bebidas`;
- `combos`;
- `ingredientes`.

Estas categorías:

- pueden renombrarse;
- pueden reorganizarse;
- conservan su slug;
- **no pueden eliminarse** desde el administrador.

La protección existe porque otras reglas del sistema usan esos slugs como identificadores funcionales.

## Categorías personalizadas

Desde Menú se pueden crear categorías nuevas.

Flujo:

```text
+ Categoría
→ nombre
→ POST /api/menu-admin { action: "createCategory" }
→ slug generado automáticamente
→ active = true
→ visibleInPos = true
→ sortOrder al final
```

El slug se genera normalizando el nombre y se hace único agregando sufijos cuando sea necesario.

Ejemplo:

```text
Postres
→ postres

Postres (si postres ya existe)
→ postres-2
```

Una categoría personalizada puede eliminarse únicamente cuando tiene **0 productos vinculados**.

El backend vuelve a validar esta condición; no confiar solo en el estado visual del botón.

## Orden de categorías

Las categorías son arrastrables desde la franja horizontal superior.

El orden persistente vive en:

`Category.sortOrder`

Endpoint lógico:

```text
POST /api/menu-admin
action = reorderCategories
categoryIds = [...]
```

El backend exige que la lista contenga exactamente las categorías administrables actuales antes de escribir el nuevo orden.

`GET /api/catalog` también ordena por `Category.sortOrder`, por lo que el orden configurado en Menú se refleja en el POS.

No volver a introducir un mapa fijo de prioridades para Pizzas/Antojos/Bebidas/etc.; el orden real debe venir de base de datos.

## Orden de productos

Dentro de una categoría los productos pueden reordenarse con drag & drop.

Para categorías normales:

`Product.sortOrder`

se actualiza en transacción.

La búsqueda debe estar vacía para permitir reordenamiento, porque ordenar una lista filtrada podría producir un orden incompleto o ambiguo.

## Destacados

`Destacados` no contiene copias de productos.

Un producto aparece allí cuando:

`Product.featured = true`

El orden de Destacados es independiente del orden del producto dentro de su categoría original.

Se guarda en:

```text
AppSetting.key = "menu.featuredProductOrder"
AppSetting.value = [productId, productId, ...]
```

Esto permite mover un combo o una pizza dentro de Destacados sin alterar su posición en Combos o Pizzas.

El POS respeta este mismo orden.

## Tarjetas de producto

La tarjeta visual canónica es la misma del menú público del cliente y se comparte entre:

- `/menu` público;
- POS interno;
- Menú administrativo.

La fuente visual única vive en `src/app/globals.css` mediante las clases `.alento-product-card*`.

Reglas:

- tarjeta oscura;
- imagen principal 1:1 a sangre;
- `object-cover`;
- nombre sobre bloque negro;
- precio / `Desde` / `Ahorra` como dato principal;
- acción circular roja `+`;
- hover y proporciones compartidas.

El Menú administrativo puede superponer badges de estado y el control `⋮⋮` porque son funciones operativas propias, pero no debe crear otra estructura visual de tarjeta.

La tarjeta completa abre el administrador del producto.

No volver a llenar las tarjetas con botones de Editar/Desactivar/Ocultar/Eliminar. Esas acciones viven dentro del popup del producto.

## Buscador

El buscador filtra productos por:

- nombre;
- descripción.

Mientras existe búsqueda activa no se permite reordenar productos.

## Administrar producto

Al hacer clic sobre una tarjeta se abre el popup de control.

Contiene:

- resumen visual;
- imagen;
- precio;
- estado;
- acciones.

### Switches rápidos

Tres estados se modifican sin cerrar el popup:

- `active`;
- `visibleInPos`;
- `featured`.

La UI actualiza el estado local y el backend persiste mediante `PATCH /api/menu-admin`.

Para productos `MODIFIER`, las opciones que no aplican se deshabilitan en UI.

### Significado de estados

`active`:
- controla si el producto está habilitado operativamente.

`visibleInPos`:
- controla si aparece como producto navegable en el catálogo del POS.

`featured`:
- controla si aparece en la categoría virtual Destacados.

Estas propiedades no deben fusionarse. Un producto puede estar activo y no visible en POS, o activo/visible y no destacado.

## Editar información

El editor permite cambiar:

- nombre;
- descripción;
- precio base / valor del sabor;
- imagen principal;
- imagen secundaria.

### Imágenes oficiales del producto

Las imágenes ya no se administran pegando URLs desde la interfaz.

Flujo vigente:

1. si el producto tiene una URL histórica externa, se sigue mostrando sin migración forzada;
2. ADMIN selecciona una imagen JPG, PNG o WebP desde el dispositivo;
3. `POST /api/product-images` guarda el archivo binario en PostgreSQL;
4. se crea una ruta interna `/api/product-images/[id]`;
5. `Product.imageUrl` o `Product.imageUrl2` pasa inmediatamente a esa ruta interna;
6. la imagen cargada se convierte en la fuente oficial del producto;
7. al reemplazar otra imagen interna del mismo slot se elimina la anterior;
8. al eliminar un producto, sus imágenes internas se eliminan por relación `onDelete: Cascade`.

Límite de entrada: **8 MB** por imagen.

Antes de persistir, el backend usa `sharp` para:

- corregir orientación EXIF;
- limitar el lado mayor a 1600 px sin ampliar imágenes pequeñas;
- convertir a WebP;
- guardar con calidad 84.

Esto evita almacenar archivos originales innecesariamente pesados en PostgreSQL y mantiene un formato uniforme para catálogo/POS.

Formatos de entrada admitidos:

- JPG/JPEG;
- PNG;
- WebP.

La carga/reemplazo en productos existentes se guarda inmediatamente y no depende del botón **Guardar cambios** del formulario. Ese botón sigue aplicando nombre, descripción, precio y demás propiedades.

Para productos nuevos, los archivos pueden seleccionarse antes de crear. El producto se crea primero y las imágenes seleccionadas se cargan automáticamente después de obtener su ID.

Las URLs históricas siguen siendo compatibles únicamente para no romper imágenes actuales. No volver a exponer campos de URL como flujo normal de administración.

El editor muestra vista previa de las imágenes y del precio.

Los estados Activo/Visible/Destacado se administran desde el popup principal, no desde el formulario de información.

## Crear productos

En categorías normales se permite crear producto.

Reglas actuales de tipo:

```text
pizzas       → PIZZA_SINGLE o PIZZA_CUSTOM, seleccionado al crear
antojos      → STANDARD
bebidas      → STANDARD
ingredientes → MODIFIER
otra categoría personalizada → STANDARD
```

No se crean productos directamente desde:

- `destacados`;
- `combos`.

Destacados deriva de `featured`.

Combos utiliza su constructor especializado.

## Precios mostrados

### PIZZA_SINGLE

El valor guardado en `basePrice` representa el valor del sabor.

En Menú se muestra:

```text
precio mínimo del tamaño
+ valor del sabor
```

Por eso la tarjeta puede mostrar `Desde $...`.

### PIZZA_TWO_FLAVORS

La tarjeta muestra:

`Precio según sabores`

porque el valor final depende de configuración.

### PIZZA_CUSTOM — Arma Tu Pizza

Arma Tu Pizza **no duplica el precio de los ingredientes en el producto padre**.

La configuración reutiliza las fuentes existentes:

- `PizzaSize` para tamaños;
- `PizzaCrust` + `PizzaCrustPrice` para bordes por tamaño;
- productos `MODIFIER` activos de la categoría `ingredientes`;
- `Product.basePrice` de cada ingrediente como su precio real;
- `IngredientGroup` para organizar la selección.

Orden de construcción en cliente y POS:

1. Tamaño.
2. Borde.
3. Completa o Mitad y mitad.
4. Ingredientes.

Si es **Completa**:

```text
precio = tamaño + borde + suma(precio de cada ingrediente seleccionado)
```

Si es **Mitad y mitad**:

1. se compara la cantidad de ingredientes de cada mitad;
2. se cobra la mitad que tenga más ingredientes;
3. el cargo es la suma de los precios reales de los ingredientes de esa mitad;
4. si ambas mitades tienen la misma cantidad, se cobra la de mayor valor.

Ejemplo con ingredientes actuales de $5.000: mitad 1 con piña + jamón (2), mitad 2 con plátano + chicharrón + jamón (3) → se cobran los **3 ingredientes** de la segunda mitad = **$15.000**.

El frontend estima el valor, pero la autoridad es `normalizeOrderLine()`, que vuelve a consultar tamaño, borde e ingredientes activos con sus precios reales. El cliente/POS no puede imponer el precio final.

La configuración guardada usa `kind = PIZZA_CUSTOM` y conserva:

- tamaño;
- borde;
- modo `WHOLE` / `HALF_HALF`;
- ingredientes completos o por mitad;
- `unitPrice` snapshot de cada ingrediente;
- cantidad de ingredientes cobrables;
- `ingredientCharge` total aplicado.

El `basePrice` del producto padre `PIZZA_CUSTOM` no participa en el cálculo comercial.

### Presentación de precio al cliente

Para evitar mostrar un valor parcial engañoso:

- la tarjeta pública de `PIZZA_CUSTOM` muestra `Desde $14.900` actualmente, tomando como referencia dinámica la pizza `PIZZA_SINGLE` completa más económica del catálogo;
- no usar el precio del tamaño más pequeño como precio público de Arma Tu Pizza;
- durante el paso de tamaño se muestra nombre + diámetro, sin valor;
- el total configurado de la pizza permanece oculto hasta que el cliente seleccione al menos un ingrediente;
- desde la primera selección de ingrediente se muestra el total dinámico;
- el POS conserva precios visibles durante todo el flujo porque es una herramienta operativa.

### STANDARD / MODIFIER

Usan `basePrice`.

### COMBO

El administrador calcula rango regular a partir de:

- reglas de pizza;
- tamaños permitidos;
- sabores permitidos;
- grupos;
- opciones;
- cantidades.

Después descuenta `comboDiscount`.

Puede existir:

- `comboRegularMin`;
- `comboRegularMax`;
- `comboFinalMin`;
- `comboFinalMax`.

## Constructor de combos

Los combos utilizan:

- `Product.type = COMBO`;
- `ComboPizzaRule`;
- `ComboPizzaSizeOption`;
- `ComboPizzaFlavorOption`;
- `ComboGroup`;
- `ComboOption`.

El constructor permite definir conceptualmente:

- cantidad de pizzas;
- tamaños permitidos;
- sabores permitidos;
- cantidad de antojos;
- productos permitidos;
- cantidad de bebidas;
- bebidas permitidas;
- descuento fijo del combo;
- imágenes y descripción.

La categoría `combos` se garantiza mediante `ensureCombosCategory()`.

Los productos `COMBO` que hayan quedado asociados a otra categoría se corrigen hacia la categoría `combos`.

## Eliminar productos

La eliminación es física, pero está protegida.

Un producto **no puede eliminarse** cuando:

- tiene historial en `OrderItem`;
- es opción de un combo;
- es sabor permitido de un combo;
- otra restricción referencial impide el borrado.

Cuando tiene historial debe desactivarse u ocultarse en lugar de eliminarse.

Esta regla preserva integridad histórica.

## Relación con POS

El POS consume:

`GET /api/catalog`

Ese endpoint entrega solo el catálogo operativo y respeta:

- categoría;
- nombre editado;
- `Category.sortOrder`;
- productos activos;
- `visibleInPos`;
- `Product.sortOrder`;
- orden independiente de Destacados;
- reglas de combo;
- tamaños;
- bordes;
- modificadores.

Menú es por tanto la fuente administrativa; `/api/catalog` es la proyección operativa.

## Archivos principales

- `src/app/interno/menu/page.tsx`
- `src/app/api/menu-admin/route.ts`
- `src/app/api/catalog/route.ts`
- `src/components/AppShell.tsx`
- `prisma/schema.prisma`

Modelos relacionados:

- `Category`
- `Product`
- `PizzaSize`
- `PizzaCrust`
- `PizzaCrustPrice`
- `ComboPizzaRule`
- `ComboPizzaSizeOption`
- `ComboPizzaFlavorOption`
- `ComboGroup`
- `ComboOption`
- `AppSetting`

## Reglas de no regresión

- no acoplar el nombre visible de una categoría a su slug;
- no cambiar el slug al renombrar;
- no permitir eliminar categorías base;
- no permitir eliminar categorías personalizadas con productos;
- no volver a forzar un orden fijo de categorías en frontend;
- no hacer que Destacados altere el `sortOrder` de la categoría original;
- no duplicar productos para implementar Destacados;
- no borrar productos con historial;
- no confiar en tarjetas del frontend para validar dependencias;
- no crear combos como productos estándar;
- no mezclar administración de estados con el formulario de edición de información.

## Mejoras futuras de Menú

Estas mejoras **no forman parte del cierre actual**. Deben tratarse como una nueva fase cuando se aprueben.

### 1. Administración de tipos de producto

Hoy `ProductType` es un enum fijo de Prisma y parte de la lógica vive en código.

Mejora futura deseada:

- definir tipos de producto desde una capa administrativa o de configuración;
- desacoplar comportamientos de slugs específicos;
- declarar por tipo si:
  - requiere Cocina;
  - usa configurador;
  - usa tamaño;
  - usa borde;
  - permite sabores;
  - permite modificadores;
  - tiene precio fijo o calculado;
  - puede ser componente de combo;
  - aparece como producto independiente;
- evitar tener que modificar TypeScript/Prisma para cada nueva familia comercial.

Antes de implementarlo se debe diseñar una estrategia de migración desde el enum actual, porque `ProductType` participa en POS, Cocina, normalización de pedidos y combos.

### 2. Modificadores

Hoy los ingredientes extra son productos `MODIFIER` globales consumidos principalmente por pizzas.

Mejora futura deseada:

- grupos de modificadores por producto o categoría;
- modificadores obligatorios u opcionales;
- mínimos/máximos;
- precio por modificador;
- modificadores gratuitos hasta cierto límite;
- disponibilidad por tamaño;
- reglas de incompatibilidad;
- orden visual;
- activación/desactivación;
- alcance por producto/categoría/tipo;
- soporte futuro para modificadores por mitad en pizzas de dos sabores.

Regla actual importante:

**las pizzas de dos sabores de sabores predefinidos no permiten ingredientes extra**, porque el modificador tradicional se aplicaría a la pizza completa.

`PIZZA_CUSTOM` sí soporta ingredientes por mitad mediante una estructura propia. No reutilizar esa semántica automáticamente en `PIZZA_TWO_FLAVORS` sin una decisión comercial explícita.

## Cierre del módulo

Menú se considera **cerrado para la etapa operativa actual**.

Puede recibir:

- correcciones de bugs;
- mejoras pequeñas de legibilidad;
- ajustes de datos.

No debe reabrirse como rediseño estructural salvo solicitud explícita.

Las mejoras de **tipos de producto** y **modificadores** quedan registradas como backlog futuro y no son requisito para operar el catálogo actual.

## Modalidad de combos de ingredientes libres (2026-12-12)

El constructor de `/interno/menu` conserva especialidades y descuento fijo. La opción Arma Tu Pizza · Ingredientes libres permite una pizza completa o mitad y mitad, de uno a seis ingredientes distintos activos por pizza completa o por cada mitad (mismo catálogo que Arma Tu Pizza), un acompañante y una bebida; el administrador selecciona tamaños y precio final por cada tamaño, acompañantes y presentaciones de bebidas. No se eligen especialidades ni se aplican recargos por ingredientes/opciones incluidos. Precio validado por servidor, no por cliente. Crear Combo Navideño con Mediana $41.900, Grande $56.900, Extra $71.900, palitos con queso/canelones y bebidas 1,5 L; seleccionar productos activos reales. La configuración no crea automáticamente el producto. `ingredientCount=0` mantiene combos existentes; `ingredientCount=1..6` y `fixedComboPrice` habilitan el nuevo modo. Snapshot de pizza guarda ingredientes y precio fijo, lectores soportan flavor/flavors históricos. Ver HANDOFF.md, DEPLOYMENT.md e INVENTORY.md.

### Ampliación de distribución de ingredientes

Los combos existentes de dos ingredientes ya permiten completa o mitad y mitad sin recrear producto. Seleccionar N ingredientes distintos por sección (N configurable entre 1 y 6); los mismos ingredientes pueden aparecer en mitades distintas. El precio permanece fijo. Cocina usa colores existentes de ingredientes. Ver HANDOFF.md.

## Edición comercial y opciones no disponibles de combos

El precio de COMBO se modifica exclusivamente en Configurar combo y precio, mediante descuento o precio fijo por tamaño. Editar información muestra valor calculado solo lectura; PATCH rechaza basePrice directo. Catálogo y ficha pública calculan rango vigente con comboConfiguration. Las opciones vinculadas no disponibles se muestran por sección y se retiran explícitamente antes de guardar, sin reactivar ni eliminar productos. Si quedan opciones obligatorias sin disponibilidad, seleccionar alternativas activas. Ver HANDOFF.md.

### Compra asistida de combos por mitades

En web, seleccionar mitad y mitad agrega un paso independiente para la segunda mitad. Cada paso muestra una lista, conserva selecciones y valida su cantidad; precio y configuración persistida no cambian. POS mantiene el selector simultáneo. Ver HANDOFF.md.

### Presentación unificada de pizzas por mitades

Arma Tu Pizza en POS muestra ambas mitades en el último paso, dos columnas responsive con búsqueda y filtro compartidos, selecciones independientes y precio vigente. En web, Arma Tu Pizza y Pizza de 2 sabores conservan pasos separados con indicador gráfico de mitad activa y resumen de primera mitad. Los combos reutilizan el mismo indicador. Sin cambios comerciales. Ver HANDOFF.md.

### Compra asistida pública de Arma Tu Pizza

Adopta encabezado, progreso, tarjetas, colores de ingredientes y acciones del configurador público de combos; mantiene pasos, filtro/búsqueda y precios por ingrediente. Completa usa un panel verde; mitades usan rojo y azul en pasos separados. POS conserva el layout de dos columnas. Ver HANDOFF.md.


## Compra guiada pública unificada — 2026-12-13

Flujos: PIZZA_SINGLE: tamaño, borde válido y extras/nota opcionales en la misma pantalla (1 paso); PIZZA_TWO_FLAVORS: tamaño/borde, primera y segunda mitad (3 pasos), nota opcional al final. PIZZA_CUSTOM: tamaño/borde, modalidad e ingredientes en la misma decisión, segunda mitad solo si corresponde (2/3 pasos). Se conserva el cobro por mitad y la aceptación de configuración del motor existente, sin introducir nuevos mínimos. COMBO: `buildPublicComboSteps` deriva cada unidad y grupo desde catálogo; omite opciones fijas preseleccionadas y grupos vacíos opcionales, conserva decisiones obligatorias sin opciones para bloquear alta; completa/mitades usan `comboIngredientSections`. Combo Navideño actual 4/5 pasos, Combo Antojo 1; no se fija por nombre. Nota de cocina deja de ser paso independiente en pizzas y combos que ya la aceptan; no se añade contrato nuevo de notas en Arma tu pizza. STANDARD sin personalización mantiene agregado directo. Un borde anterior inválido requiere selección explícita, sin sustituir automáticamente por uno de pago. Selecciones se mantienen al retroceder; mitades siguen independientes. Catálogo, estimadores, builders, validación de servidor, snapshots y carrito son los existentes. No migraciones. Nuevos productos reutilizan estas rutas y componentes según tipo. Ver UI_VISUAL_SYSTEM.md.


### Presentación de opciones de compra — 2026-12-13

Toda opción con foto dentro de la compra guiada usa PublicPurchaseChoice con media cuadrada y sin recorte; tamaños e ingredientes sin foto mantienen formato compacto. Borde, extras, nota y resumen utilizan PublicPurchaseOptional rojo con icono y chevron, solo cuando el recorrido existente los admite. No se modifica ningún paso, nota admitida, precio, dato, selector de POS o contrato de carrito. Ver UI_VISUAL_SYSTEM.md.


### Carrito público estructurado (2026-12-13)

/cart utiliza PublicCartLine con presentPublicCartConfiguration de orderPresentation.ts. Reutiliza presentOrderItemConfiguration y presentComboOrderConfiguration; este último expone flavorNames opcional para combos de especialidades múltiples, preservando flavor textual existente. PIZZA muestra tamaño/borde/forma, sabores por mitad cuando corresponden, extras y cantidades. PIZZA_CUSTOM separa ingredientes completos o mitades sin exponer datos internos de cobro. COMBO mantiene cada pizza por unidad, tamaño, forma, ingredientes o sabores y grupos de opciones; Antojo se presenta como Acompañante sin modificar snapshot. STANDARD y configuraciones ausentes/no reconocidas usan detail anterior sin reinterpretarlo. Notas y precios de línea conservados. Storage alento-cart-v1, altas, eliminación, control de cantidades, subtotal, upsell, checkout y validación de servidor sin cambios. No se modifica el carrito de prueba Home2 ni POS. Ver UI_VISUAL_SYSTEM.md y AGENTS.md.


### Cantidad visible de ingredientes en carrito (2026-12-13)

presentPublicCartConfiguration añade ingredientCount opcional por fila de ingredientes; deriva de listas válidas del snapshot, no de billableIngredientCount, precio, texto o recetas de especialidades. PIZZA_CUSTOM: completa y cada mitad por separado; COMBO de ingredientes: cada pizza y cada mitad por separado, incluso selección vacía explícita (0); si el dato falta o es incompleto se omite el número. Pizza tradicional: solo extras seleccionados, una selección por entrada y cantidades de unidades conservadas en el texto. No contar sabores, borde, bebidas, acompañantes o grupos. El presentador de combos expone conteos opcionales exclusivamente cuando el carrito los solicita, preservando la salida de los demás consumidores. PublicCartLine usa contador compacto y filas de grupo diferenciadas. Sin cambios de cálculo, checkout, snapshots, persistencia o inventario.


### Relación con sistema de configuración operativa (2026-12-13)

La experiencia pública conserva el recorrido guiado oscuro aprobado; los controles comunes de PublicPurchaseControls y PublicPurchaseHeader admiten la variante clara de POS. No cambiar publicPurchaseFlow ni pasos de cliente para acelerar al operador. Ambos usan catálogo, builders y estimadores compartidos. Ver POS.md y UI_VISUAL_SYSTEM.md.


### Reutilización del carrito en POS (2026-12-13)

La tarjeta pública es ahora compartida con POS (tema claro y acciones propias mediante PosCartLine). El cliente conserva tema oscuro, detalle, contadores, eliminación y reglas de cantidades anteriores. No cambia el presentador ni los contratos de carrito/checkout.


Corte de calidad 2026-12-13: compra pública y carrito compartido integrados en main; CI #482 y #484–#490 aprobados. POS adopta densidad compacta independiente del cliente. Confirmar SHA y validación productiva en CURRENT_STATE.md; no alterar precios o reglas por ajustes visuales.

## Precios públicos · 2026-12-16

La carta, categoría y ficha usan publicStartingPrice.ts. publicSeoPrices.ts adapta los registros de Prisma. El menor precio activo de masa se determina por valor, sin depender del orden de visualización. Arma tu pizza conserva la referencia de la pizza completa más económica y el respaldo de $14.900 sin datos. Esa referencia no genera una oferta de precio fijo en JSON-LD. Los combos reutilizan comboPriceRangeFromRecord y muestran «Desde» si el máximo supera el mínimo. Configuración, importes por tamaño, cobro, carrito y POS permanecen sin cambios.

## SEO de carta móvil · 2026-12-16

El servidor entrega enlaces alfabéticos en /menu y PublicMenuClient mantiene la compra rápida desde foto y botón +. El título abre la URL histórica de la ficha. Los destacados participan en enlaces de pedido por ID. productCopy.ts adapta textos de catálogo para fichas, categorías, vista rápida, fotos y metadatos. Los textos editoriales de pizza solo se aplican si coincide la receta publicada. La Chicharrona indica mozzarella importada sin país ni marca. Sitemap incorpora imágenes y excluye categorías vacías, que también indican noindex. Validar tras el despliegue las URL en Search Console, imágenes y compra móvil. No se modifican precios ni configuradores.
