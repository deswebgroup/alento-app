# Pulido visual de configuradores del POS

Última actualización: 2026-12-13. Las reglas iniciales son referencia legacy; prevalece el estándar integral final.

Este documento registra el criterio visual aplicado a los configuradores de pizza y combo del POS.

## Objetivo

Mejorar legibilidad y jerarquía sin alterar la lógica estructurada de productos ni `OrderItem.configuration`.

## Reglas visuales actuales

- Los configuradores usan `ui-sans-serif`, `system-ui`, `-apple-system`, `BlinkMacSystemFont` y `Segoe UI` para una apariencia más limpia y legible.
- Los títulos de producto tienen menos peso bruto, mejor tracking y jerarquía más refinada.
- Cada grupo funcional se presenta dentro de un contenedor visible con borde gris cálido, fondo blanco suave y sombra ligera.
- Los contenedores se usan para separar visualmente Tamaño, Sabor 1, Sabor 2, Borde, Ingredientes extra y grupos de combo como Antojo o Bebida.
- Los títulos de sección usan un peso medio-alto en lugar de `font-black` visualmente pesado.
- Las opciones conservan selección fuerte: negro para selecciones principales y rojo Alentó para modificadores seleccionados.
- Los estados hover reciben una sombra mínima para mejorar lectura sin generar ruido.
- Los chips auxiliares como `Opcional`, `Incluida en el combo` o los contadores de selección usan borde y sombra muy suaves.
- El precio y la acción inferior conservan jerarquía clara, pero con tipografía menos pesada.

## Bordes por tamaño

La mejora visual no cambia la regla comercial existente:

- cada borde muestra el precio configurado para el tamaño actualmente seleccionado;
- precio `0` se muestra como `Incluido`;
- una combinación sin precio configurado se muestra como `No disponible`;
- al cambiar tamaño, si el borde actual deja de ser válido, se selecciona automáticamente el primer borde disponible.

## Integridad

Este bloque es exclusivamente de UX/CSS. No modifica Prisma, contratos de API, IDs estructurados ni snapshots de precios guardados en pedidos.

## Archivos

- `src/app/product-config-polish.css`
- `src/app/layout.tsx`
- `src/components/StructuredPosPage.tsx`

Los estilos de este archivo se cargan después de `pos-polish.css` para aislar el pulido de configuradores del resto del sistema.


## Estándar vigente — sistema integral 2026-12-13

La descripción anterior queda como referencia histórica de los modales legacy. /interno ahora usa OperatorPurchaseShell y controles comunes PublicPurchaseControls en tema claro, sin depender de los selectores globales de los antiguos modales z-50/alento-card. Pizzas simples, dos sabores, Arma tu pizza y combos: una pantalla desplazable, secciones fijas sin flechas en orden tamaño, borde si aplica, forma/ingredientes/sabores y demás opciones, notas existentes al final, mitades paralelas en escritorio/apiladas en móvil, conteos, buscador/filtros de ingredientes, imágenes cuadradas de opciones de combo cuando exista foto, incluso opción única. Conserva precio fijo al pie, ahorro existente, alta o Guardar cambios. No obliga al operador a navegar por pasos ni agrega opciones no admitidas. Ver UI_VISUAL_SYSTEM.md y POS.md para reglas vigentes. Los CSS antiguos se mantienen porque otros consumidores pueden depender de ellos; no se retiran sin revisión separada.


Refinamiento aprobado 2026-12-13: no usar PizzaHalfIndicator en /interno ni PublicPurchaseOptional para secciones operativas; conservar imágenes de opciones del catálogo, colores y contadores. El cliente no cambia. Borde visible y deshabilitado si falta tamaño. Los controles de precio y acción permanecen fijos al pie. Ver HANDOFF.md.


Actualización 2026-12-13: las opciones de producto de todos los grupos muestran imagen cuadrada 1:1 siempre que esté disponible en catálogo, incluso si el grupo contiene una sola opción. Sin cambio de selección automática ni de límites comerciales.
