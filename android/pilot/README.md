# Alentó Pizza — piloto 2B

## 2026-12-24 — Integración única aprobada (PR #33)

Se conserva main web 007b32b íntegro y se integra únicamente APK Pizza 0.1.5 (code 6), paquete existente y origen https://alentopizza.com. Se retiran del árbol activo core/customer/staff/proPilot/lab y sus CI; historial recuperable en 11de9ef. GPS nativo no conectado: fuentes Kotlin de referencia en ese SHA, no activar permisos ni puente hasta validar transporte y API. CI previo Android 51658377415 y 51658377419 verde; CI integración pendiente. Restricciones web antiguas se conservan temporalmente hasta revisar consumidores y transición de dominios; no retirar DNS ni EasyPanel. Reversión por revert del merge. Siguiente: CI exacto, limpieza web de dominios y validación física.

## 2026-12-24 — Decisión vigente: APK única Alentó Pizza

Responsable aprueba unificación y reutilización del piloto Pizza. Sustituye decisión de dos aplicaciones y dominios separados. Origen único https://alentopizza.com, mismo paquete com.alentopizza.mobile.customer.pilot y firma existente, candidato 0.1.5-pilot code 6. Roles y autenticación web existentes; no duplicar negocio. Primera fase solo cambia origen, versión, pruebas de origen y CI del piloto. GPS nativo aún no integrado: validar transporte aislado antes de reutilizar servicio Kotlin y API canónica; permisos bajo demanda, detener al desactivar/revocar, conservar GPS web. BRIDGE_TIMEOUT 0.1.4 Pro confirmado físicamente incluso con permisos manuales; causa no confirmada. Pro y dominios anteriores quedan históricos, no retirar hasta inventario y validación; sin cambios main, DNS, DB o EasyPanel en esta fase. CI, firma, DAL raíz y prueba física pendientes; no afirmar APK operativa. Reversión por revert y build superior. Siguiente: verificar CI exacto, asociación raíz y navegación/roles; luego propuesta técnica del puente GPS.

Inicio oficial https://clientes.alentopizza.com/ mediante TWA, sin puente ni nuevos permisos. No es sandbox de solo lectura. No usar cuentas, confirmar pedidos ni habilitar Push. Usar navegador de prueba sin sesión previa. LAB independiente.

## Actualización 0.1.4-pilot

Origen exclusivo Clientes; usar misma clave existente. Reautenticación WhatsApp y carrito nuevo por separación de origen. Pruebas supervisadas de login autorizadas; no confirmar pedidos ni activar Push sin autorización.

## Actualización histórica 0.1.1-pilot

Descargar nuevo artefacto en carpeta nueva, ejecutar el mismo script con la clave piloto existente y comprobar que la huella coincide antes de instalar sobre la versión anterior. No desinstalar ni borrar datos. Si falta la clave, detenerse antes de firmar. No requiere despliegue web. Mantener prueba sin login, pedidos ni Push.

## Firma local Windows

1. Instalar Android Studio oficial y SDK Build Tools 35.0.0 (SDK Manager, Show Package Details).
2. Descargar artefacto unsigned del CI piloto aprobado, descomprimir en carpeta local nueva.
3. Revisar sign-pilot.ps1, comprobar SHA256SUMS.txt, abrir PowerShell en carpeta. Ejecutar `powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\sign-pilot.ps1` (si Windows marca archivo descargado, revisar origen y desbloquear solo ese script con Propiedades/Desbloquear; no desactivar política global). Parámetros -Sdk -JavaHome -KeyDir si rutas distintas.
4. Crear contraseña exclusiva; conservar clave privada fuera de Git y respaldarla cifrada. El script usa la misma clave si existe y valida APK firmado. Nunca enviar clave/contraseña.
5. Compartir solo PILOT-FINGERPRINT.txt; assetlinks-pilot-proposed.json es borrador, no desplegarlo. El APK puede instalarse después de aprobación de asociación; no activar operaciones reales.
6. CI no acredita firma ni ejecución real. DAL handle_all_urls exacto, verificar HTTPS y respuesta JSON sin redirecciones; autorizar cambios productivos por separado.

Rollback: retirar asociación específica (aprobación y despliegue) y desinstalar solo piloto. Mantener LAB CI #7/2A.3. No publicar en Play.
