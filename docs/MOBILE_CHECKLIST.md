# Alentó Mobile — checklist maestro y punto de reanudación

## 2026-12-15 — Parche web 2A.1 aprobado por CI; pendiente instalar sitio

[Android Lab Site Patch](https://github.com/deswebgroup/alento-app/actions/runs/49597078967) del SHA `b1f898b713da3a27c51bda1a85708fa091b791bc` success: Node 7/7 pruebas (5 puente y 2 servidor); verificación SHA256SUMS original CI #4 (5 archivos); copia exclusiva JS/HTML; comparación byte a byte DAL, CSS, Dockerfile y server; HTTP con marca Revisión web 2A.1, DAL igual, API 404 y Host productivo 421. [Artefacto lab-site-ci4-patch](https://github.com/deswebgroup/alento-app/actions/runs/49597078967/artifacts/16907771661), 5354 bytes, digest ZIP sha256:c3b55d0a5ac6d50fe4607b1f1535f005c1f07cc522e6cba2c223df237f84fe76, no expirado al verificar. No se ha descargado ni desplegado el ZIP desde asistente. El responsable debe extraer solo lab-site.zip y cargar en app_alento/mobile-lab, implementar únicamente ese servicio. Conservar APK CI #4, DNS, puerto, TLS y DAL. Reversión: ZIP original CI #4. Verificar marcador 2A.1 y ambos APK, saludo/pong, repetir y reabrir. Si sigue sin canal, obtener diagnóstico de callbacks y versión Chrome, sin relajar origen. CI Android integral [ejecución](https://github.com/deswebgroup/alento-app/actions/runs/49597079043) aún en curso al registrar; genera APK nuevos que NO corresponden al sitio parcheado y no deben instalarse. Este commit documental no activa CI; evidencia corresponde al SHA funcional citado. Main y producción sin modificaciones; no se confirma comunicación real todavía. 

## 2026-12-15 — Prueba real Android: puente sin respuesta; corrección web aprobada

Ambas APK conectadas CI #4 abren laboratorio a pantalla completa según capturas del responsable, origen HTTPS correcto, DAL/canal/respuesta pendientes y mensaje Sin canal Android. No se valida todavía puente ni identidad. Se detectó que JS exigía saludo y puerto juntos, mientras Chromium transfiere puerto con mensaje vacío y envía saludo posteriormente por el puerto (https://developer.chrome.com/docs/android/post-message-twa; https://chromium.googlesource.com/chromium/src/+/bc7514a7cf7b67ffc3fb0698310a23246df5a7c5/chrome/android/java/src/org/chromium/chrome/browser/browserservices/PostMessageHandler.java). El origen nativo puede ser android-app://host con URI de paquete; se admiten únicamente HTTPS exacto y variantes explícitas de ese host/IDs LAB, evento confiable sin Window fuente, un puerto, saludo exacto y pong permitido, comprobando audiencia cuando el origen incluye paquete. No se acepta null ni orígenes arbitrarios. Diagnóstico no autentica ni concede permisos; éxito solo tras pong. Pruebas de secuencia Chromium, origen inválido, spoof, duplicado, cierre, audiencia y timeout. Marca web 2A.1 para identificar despliegue. No se cambia Kotlin, APK instalados, DNS, servidor, permisos, DAL ni main. Nuevo workflow Android Lab Site Patch descarga artefacto CI #4 exacto, verifica SHA256SUMS y huella, sustituye solo JS/HTML y publica lab-site-ci4-patch con ZIP; CI completo normal puede recompilar por sus filtros, pero sus APK/certificados nuevos NO se usan en esta prueba. CI de corrección pendiente. Main 2203efd [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969); PR #22/#21/#5 intactos. Próximo: validar CI de parche, descargar ZIP interno, subir solo a servicio mobile-lab e implementar manualmente; verificar marcador 2A.1 y DAL sin cambios, abrir APK CI #4, probar ambas audiencias y repetir. Revertir subiendo ZIP original CI #4 si falla. Si sigue sin canal, revisar callbacks nativos y origen real con diagnóstico; no omitir controles. No conectar a producción.

## 2026-12-15 — Laboratorio HTTPS desplegado por el responsable; DAL visible

Cierre documental de la configuración aprobada. El responsable creó el servicio temporal mobile-lab dentro de app_alento (sin proyecto adicional), cargó lab-site.zip del [artefacto conectado CI #4](https://github.com/deswebgroup/alento-app/actions/runs/49448990094/artifacts/16836912848), configuró DNS A mobile-lab, HTTPS con letsencrypt, ruta / y destino HTTP 8080. Capturas aportadas: logs de arranque del servidor, dominio correcto, página de diagnóstico abierta desde navegador y JSON de /.well-known/assetlinks.json accesible sin parámetros. La captura del JSON muestra ambos IDs LAB y huella 3F:85:12:04:82:31:9A:EE:33:AA:8D:CC:15:17:8F:1D:50:13:AA:F2:5C:53:DD:A1:9F:43:79:E1:83:D3:BC:31, coincidente con logs del CI #4. En otro perfil de navegador desapareció el aviso No seguro, según reporte/capturas; no se verificaron independientemente cadena TLS, cabeceras HTTP ni firma del APK instalado. Los 404 iniciales correspondían a anfitrión mal escrito y luego a parámetros utm_source añadidos a URL; el servidor usa rutas exactas. Acceder copiando URL sin parámetros. No se requiere modificar servidor para esta prueba. No se cambia código, CI, main ni infraestructura desde el asistente; SHA productivo exacto sin confirmar. Main vigente `2203efd7cee4c1c27e3639d41fd1f7e0518b1d51` [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969); PR #22/#21/#5 intactos. CI Android funcional `d61f078` aprobado. Siguiente: abrir los APK conectados del mismo artefacto (no los bloqueados), probar TWA/ping-pong de ambos, repetición, retorno/reapertura y fallos controlados, registrar capturas y versión Android/Chrome. Sin canal Android en navegador normal es esperado. No dar por aprobado DAL en dispositivo ni comunicación Kotlin hasta evidencia. No conectar a producción. Reversión de registro: revert documental en rama móvil; infraestructura temporal solo retirar con autorización.

## 2026-12-14 — CI #4 aprobado; artefacto conectado disponible

Cierre documental del ajuste aprobado. [Android Lab CI #4](https://github.com/deswebgroup/alento-app/actions/runs/49448990094) del SHA `d61f0785dc50be6fc612d519a24a9db06bece9ae` finalizó success. El log reproduce curl 56 en el intento 1; HTTP 200 en intento 2, coherente con carrera de arranque. Se superaron pruebas web, compilaciones bloqueada/conectada, Kotlin tests/lint, verificación de paquetes/firmas/permisos, DAL exacto, API 404, Host productivo 421 y contenedor Docker. [Artefacto conectado](https://github.com/deswebgroup/alento-app/actions/runs/49448990094/artifacts/16836912848): 6 archivos subidos, 5.001.757 bytes, digest ZIP sha256:e1f288c84590c1e46bb132fd27d102436805ee8c74e234533c9d71bc188764c3; no expirado al verificar. Ambos APK del CI firmados con huella debug 3F:85:12:04:82:31:9A:EE:33:AA:8D:CC:15:17:8F:1D:50:13:AA:F2:5C:53:DD:A1:9F:43:79:E1:83:D3:BC:31 (logs apksigner; no se descargaron binarios aquí). [Artefacto bloqueado](https://github.com/deswebgroup/alento-app/actions/runs/49448990094/artifacts/16835638776) también publicado. Usar APK y lab-site.zip del mismo artefacto conectado; no reutilizar certificados de otros CI.

Responsable confirma que desde inicio Android solo instaló APK; no implementó cambios en EasyPanel. No se ha verificado SHA productivo exacto, DNS/TLS ni conexión TWA en dispositivo. Main `20f3f233b4270ed9559602183bfae95896cdd29b` [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49445270264), PR #22/#21/#5 intactos. Siguiente propuesta: evitar otro proyecto, usar temporalmente servicio estático aislado mobile-lab dentro de app_alento (o alojamiento externo si se prefiere), conservando origen fijo mobile-lab.alentopizza.com y sin cambiar alento-app, datos ni credenciales. Requiere confirmación de alojamiento/infraestructura por responsable; no desplegado. Revisar disponibilidad recursos, DNS, HTTPS, respuesta DAL y aislamiento antes de instalar APK conectados; después prueba real de comunicación y propuesta separada para conexión al sistema actual con firma y permisos revisados. No registrar credenciales ni habilitar escrituras/notificaciones reales. Registro exclusivamente documental, no dispara CI por filtros; evidencia de código corresponde al SHA anterior. Reversión: revert de este registro sin tocar producción.

## 2026-12-14 — CI #3 fallido en prueba de arranque Docker; corrección aprobada

[Android Lab CI #3](https://github.com/deswebgroup/alento-app/actions/runs/49447370263) del SHA `ff4288536ce8354f0f37f782952bae63ff82f191`: pruebas web, dos compilaciones Kotlin, lint, tests, firma y permisos de APK conectados, generación DAL y construcción de imagen Docker aprobadas. La primera consulta HTTP al contenedor falló con curl 56 (connection reset by peer); no se conservaron logs del contenedor. Hipótesis: carrera de arranque; causa raíz aún no confirmada. El artefacto conectado no se publicó y no debe desplegarse. Se modifica exclusivamente el workflow: espera acotada de disponibilidad HTTP 200 (20 intentos, límites de conexión/solicitud), comprobar proceso en ejecución, conservar estado/logs al fallar antes de limpieza y propagar el código de error. Mantener intactas las comprobaciones DAL exacto, API 404, Host productivo 421, firmas, permisos y publicación condicionada al éxito. No se cambian versiones, código Kotlin/servidor, main ni servicios productivos. Nuevo CI pendiente al registrar; verificar SHA exacto y artefacto.

El responsable consulta si es necesario crear otro proyecto EasyPanel y ofrece sus cuentas reales de cliente/admin y pruebas manuales de pedidos. No se requiere un segundo proyecto para la integración final. Mantener prueba técnica TWA aislada; evaluar alojamiento estático externo o servicio separado en el proyecto existente, sin modificar producción. La ubicación del laboratorio aún no se decide; la guía EasyPanel es una opción, no requisito. Cambiar origen exige alinear APK, sitio y DAL y aprobación previa. Para pruebas posteriores contra producción: comenzar con navegación y sesiones de solo lectura; revisar efectos secundarios de pedidos, inventario, caja, puntos, auditoría, cocina y notificaciones, no asumir que borrar revierte todo. Sin autorización de conexión productiva o escrituras automáticas en este ajuste. No se crean pedidos, no se usan credenciales ni se cambia DNS/EasyPanel. Main `20f3f23` [CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49445270264), PR #22/#21/#5 intactos. Reversión: revertir commit correctivo en rama móvil. Próximo: confirmar CI #4 y paquete conectado; acordar origen HTTPS aislado antes de despliegue.

## 2026-12-14 — Fase 2A aprobada: laboratorio HTTPS y APK conectados

Responsable aprobó iniciar el laboratorio estático aislado y diagnóstico de TWA/Kotlin tras confirmar instalación fase 1. Base móvil `8fa8f4d15702ef8e0923259d68d55622723f58fe`, [Android Lab CI #2](https://github.com/deswebgroup/alento-app/actions/runs/49445211197) aprobado para código anterior `2ef431d`; main `20f3f23` [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49445270264). Se incorpora pantalla responsive de diagnóstico, timeout, repetición, rechazo de origen/comando y cierre de sesión de prueba; el estado web solo confirma el canal y respuesta, no identidad ni TWA a pantalla completa. Kotlin invalida callbacks de intentos antiguos y permite reabrir; mantiene DAL y origen fijo. CI conserva APK bloqueados y añade variante explícita conectada, auditoría de firma/paquete/permisos, generación de DAL con huellas del mismo APK, ZIP de sitio estático y prueba HTTP/contenedor. El servidor sirve cuatro rutas exactas, exige Host de laboratorio, sin API, DB, cookies emitidas, redirecciones, logs de solicitudes ni credenciales; Docker Node 22 usuario no root. No se toca src/, public/, Prisma, Quality CI, main ni EasyPanel. Sin Firebase, Wallet, GPS, login ni AAB. Ver [MOBILE_LAB_DEPLOYMENT](MOBILE_LAB_DEPLOYMENT.md) para despliegue manual aislado, certificados, pruebas y reversión. CI del nuevo SHA pendiente al escribir, no asumir APK ni despliegue. Próximo: verificar Android Lab CI y artefactos, luego el responsable crea servicio/DNS HTTPS nuevo, sin modificar producción, valida DAL e instala APK del mismo artefacto. No se ha provisionado infraestructura. PR #22/#21/#5 intactos.

## 2026-12-14 — Fase 1: instalación Android confirmada por el responsable

El responsable confirmó mediante checklist de 10/10 y dos capturas aportadas en conversación: instalación y apertura de Alentó Pizza LAB y Alentó Pro LAB, bloqueo preventivo de conexión a producción. Evidencia de compilación: [Android Lab CI #2](https://github.com/deswebgroup/alento-app/actions/runs/49445211197), SHA `2ef431dc82044beeca2ca13420bfb0b5d74dd146`, success; artefacto [alento-lab-apks](https://github.com/deswebgroup/alento-app/actions/runs/49445211197/artifacts/16835029851). Se cierra la prueba básica de instalación según reporte del usuario; modelo, versión Android, huellas de firma y revisión independiente de binarios/permisos no comprobados. Las capturas no se incorporan al repositorio; no publicar datos personales. No se ha validado TWA, postMessage, DAL, autenticación ni aislamiento de sesiones en dispositivo. Quality CI main `20f3f233b4270ed9559602183bfae95896cdd29b` [aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49445270264); SHA productivo exacto no confirmado. Próxima actividad: proponer y aprobar Fase 2A, laboratorio estático HTTPS exclusivo `mobile-lab.alentopizza.com`, sin APIs, datos, cookies de autenticación, credenciales, base de datos, redirecciones a producción ni notificaciones; generar APK conectados explícitamente, obtener huellas del certificado exacto, publicar DAL en el origen aislado y comprobar ping/pong, fallos, navegación y recuperación. No provisionar DNS/EasyPanel ni habilitar conexión hasta autorización específica. No se modifica código, CI, permisos ni infraestructura en este registro. Reversión: revertir el commit documental. No se dispara nuevo CI Android por filtros de rutas; evidencia del SHA funcional citado. PR #22/#21/#5 intactos.

## 2026-12-14 — Android Lab CI #2 aprobado y APK disponibles

Cierre documental del ajuste previamente aprobado, sin cambios funcionales. [Android Lab CI #2](https://github.com/deswebgroup/alento-app/actions/runs/49445211197) del SHA `2ef431dc82044beeca2ca13420bfb0b5d74dd146` finalizó success: SDK 36, Gradle, :core:testDebugUnitTest, :customer:lintDebug, :staff:lintDebug, :customer:assembleDebug y :staff:assembleDebug; BUILD SUCCESSFUL. El log confirma dos archivos subidos y el artefacto [alento-lab-apks](https://github.com/deswebgroup/alento-app/actions/runs/49445211197/artifacts/16835029851) (4.994.281 bytes; no expirado al verificar; digest ZIP sha256:a130b65875c5d068b07b3b0b04225b4d53799c255b3ca6ff588d0d60e5b3c884). No se inspeccionaron los APK individualmente ni se instalaron en dispositivo; el ZIP debe extraerse y comprobarse antes de la prueba. Compilación por defecto con LAB_ENABLED=false, no producción. Quality CI de main `20f3f233b4270ed9559602183bfae95896cdd29b` [aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49445270264). No se confirmó SHA desplegado. Próximo: instalar ambos APK debug y verificar nombres, apertura, botón Abrir prueba TWA deshabilitado y ausencia de permisos sensibles; desinstalar al finalizar. El origen HTTPS/DAL permanece sin provisionar y requiere propuesta/aprobación separada. No cambiar main, EasyPanel, DNS, Prisma, permisos o integraciones. Commit de registro documental no activa Android Lab CI por sus filtros de rutas; la evidencia corresponde al SHA de código citado, no al nuevo SHA documental. Reversión: revertir registro en rama móvil, sin afectar APK ni producción.

Actualización: 2026-12-14 (America/Bogota). Responsable aprobó corregir CI Android y registrar continuidad en ambas ramas. Este documento es canónico en `feat/alento-mobile-foundation` mientras el laboratorio no se fusione. Main continúa su evolución independiente; no se congela ni depende del CI Android.

## Retomar desde cualquier conversación

1. Leer AGENTS.md, HANDOFF.md, CURRENT_STATE.md y ROADMAP.md de main; verificar SHA, commits, PR y Quality CI real de main.
2. Leer este checklist desde la punta vigente de la rama móvil, MOBILE_ARCHITECTURE.md, MOBILE_SECURITY.md, ANDROID_RELEASE.md y android/README.md. Comprobar SHA móvil, commits, CI exacto, jobs y artefactos (no confiar en un estado histórico).
3. Identificar la primera actividad no completada, verificar dependencias y alcance, proponer visual/diagrama y obtener aprobación antes de modificar. No fusionar, desplegar, configurar DNS, enviar notificaciones ni tocar datos reales sin autorización específica.
4. Tras cada avance actualizar este checklist y HANDOFF/CURRENT_STATE de la rama móvil: fecha, aprobación, archivos, pruebas, estado real del CI, evidencia, riesgos, reversión y siguiente acción. Mantener referencias en main si cambia la ubicación/estado general; evitar duplicar el checklist. Registrar resultados posteriores con enlaces a ejecuciones exactas. No marcar como validado lo que solo tiene código.
5. Antes de integrar, revisar divergencia con main y consumidores, preservar cambios concurrentes, ejecutar CI web y móvil aplicables, obtener autorización de fusión. No forzar push ni cerrar PR ajenos.

## Corte verificable

- Base web: `b4a6d66d6c8749e29913ddf124d7bf4504212211`, [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49408615455). SHA desplegado exacto no confirmado.
- Prototipo móvil publicado: [c31d84a](https://github.com/deswebgroup/alento-app/commit/c31d84ac30e6f98ce0704594403f70109b853d2d).
- [Android Lab CI #1](https://github.com/deswebgroup/alento-app/actions/runs/49443828373): fallido en setup-android@v3; sdkmanager no encuentra paquete retirado `tools`. Java preparado; Gradle, pruebas, lint y APK omitidos. No hay resultado verificable de pruebas locales Kotlin de la sesión previa: no contabilizar las 16 comprobaciones mencionadas como ejecutadas.
- Corrección aprobada: actualizar checkout v6, setup-java v5 y setup-android v4.0.4 (solución upstream para tools; https://github.com/android-actions/setup-android/releases/tag/v4.0.4). Sin cambios en Gradle, Kotlin, manifests, pruebas, permisos ni web. CI de la corrección pendiente al escribir; comprobar ejecución del SHA actual. No se promete APK hasta CI y artefacto verificados.
- PR #22/#21/#5 intactos. Sin cambios productivos ni infraestructura. El laboratorio tiene URL de prueba deshabilitada por defecto; origen propuesto sin provisionar.

## Fase 0 — arquitectura
- [x] Definir hipótesis TWA + Kotlin; decisión final condicionada a prueba real.
- [x] Separar aplicaciones cliente y personal; núcleo y reglas web compartidos.
- [x] Definir aislamiento y reversión.
- [x] Crear rama experimental y documentación de arquitectura/seguridad.
- [x] Establecer checklist y protocolo de continuidad.

## Fase 1 — base Android
- [x] Incorporar proyectos customer, staff y core con IDs temporales.
- [x] Incorporar código ping/pong y pruebas unitarias (implementado, no validado en dispositivo).
- [x] Incorporar CI independiente.
- [x] Aplicar ajuste al workflow por fallo de SDK (CI #2 aprobado).
- [x] Confirmar preparación SDK y compilación Kotlin (CI #2).
- [x] Confirmar pruebas unitarias y lint de ambos paquetes (CI #2).
- [x] Verificar artefacto publicado con dos archivos debug (logs y metadatos; contenido individual pendiente de inspección).
- [x] Instalar ambos APK en dispositivos reales y verificar bloqueo predeterminado (confirmación del responsable; auditoría de binarios/permisos pendiente).

## Fase 2 — integración segura
- [x] Aprobar alcance de fase 2A y preparar sitio estático/diagnóstico en rama móvil (CI pendiente al registrar).
- [x] Compilar variantes conectadas y verificar firmas/permisos (CI #3; artefacto conectado no publicado).
- [x] Corregir comprobación de arranque Docker y conservar diagnósticos (CI #4 aprobado).
- [x] Verificar CI completo y artefacto conectado del SHA correctivo (CI #4; logs y metadatos).
- [x] Acordar alojamiento HTTPS aislado y configurarlo (servicio temporal mobile-lab dentro de app_alento; confirmado por responsable).
- [x] Comprobar JSON DAL visible en navegador y coincidencia de huella con CI #4 (captura del responsable).
- [ ] Verificar cadena TLS y Digital Asset Links en dispositivo, con APK exactos de prueba.
- [x] Abrir laboratorio desde ambas APK conectadas (capturas del responsable; puente pendiente).
- [x] Confirmar CI del parche web 2A.1 y artefacto con certificados CI #4.
- [ ] Actualizar únicamente mobile-lab con lab-site.zip parcheado y verificar marca 2A.1.
- [ ] Validar postMessage para ambos paquetes, origen inválido, navegación externa, reconexión y fallback.
- [ ] Diseñar y validar aislamiento de sesiones/roles, revocación y permisos por audiencia; no confiar en package o mensaje como credencial.
- [ ] Validar compatibilidad por versión y modo web sin puente; verificar flujos de menú, carrito, checkout, cocina, caja y reparto en entorno aislado.
- [ ] Definir integración productiva por etapas con autorización separada.

## Fase 3 — cumplimiento Google Play
- [ ] Verificar cuenta, políticas y requisitos de SDK vigentes; definir IDs definitivos y distribución de personal.
- [ ] Política de privacidad y tratamiento de datos en Colombia.
- [ ] Eliminación de cuenta y datos, retención legal, acceso seguro de revisores.
- [ ] Seguridad de datos, permisos mínimos, clasificación y ficha comercial.
- [ ] Play App Signing, AAB y DAL de certificados de distribución.

## Fase 4 — capacidades nativas
- [ ] Evaluar CustomerAppInstallation y contratos de dispositivos antes de FCM.
- [ ] Push nativo, preferencias, consentimiento, revocación y deduplicación con Web Push.
- [ ] Wallet: emisor, tarjeta de fidelización, QR opaco, saldo canónico.
- [ ] Completar canje Club como fase comercial separada.
- [ ] Recordatorios de proximidad mediante Wallet; no GPS de fondo solo para publicidad.

## Fase 5 — publicación
- [ ] Pruebas internas, regresiones reales cliente y personal, accesibilidad y recuperación de errores.
- [ ] Revalidar compatibilidad de main y evidencia CI de ambas líneas.
- [ ] Aprobación de Google, publicación autorizada y validación productiva sin afectar canal web.

## Fase 6 — evolución
- [ ] GPS operativo nativo únicamente ampliando flujo canónico y con nueva aprobación (AGENTS.md).
- [ ] Impresión Bluetooth, biometría, escáner, alertas operativas.
- [ ] Widgets, favoritos, pedidos grupales, regalos/cupones, evaluación iOS.

## Siguiente acción

Descargar artefacto lab-site-ci4-patch aprobado (CI 49597078967), extraer lab-site.zip y actualizar solamente mobile-lab; verificar marca 2A.1. Conservar APK y certificados CI #4. Probar ambas aplicaciones y registrar evidencias; no conectar a producción.
