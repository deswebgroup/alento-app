# Alentó Pizza — piloto 2B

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
