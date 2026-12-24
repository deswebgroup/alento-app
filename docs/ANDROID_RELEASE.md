# Android — compilación y publicación

## 2026-12-24 — Integración única aprobada (PR #33)

Se conserva main web 007b32b íntegro y se integra únicamente APK Pizza 0.1.5 (code 6), paquete existente y origen https://alentopizza.com. Se retiran del árbol activo core/customer/staff/proPilot/lab y sus CI; historial recuperable en 11de9ef. GPS nativo no conectado: fuentes Kotlin de referencia en ese SHA, no activar permisos ni puente hasta validar transporte y API. CI previo Android 51658377415 y 51658377419 verde; CI integración pendiente. Restricciones web antiguas se conservan temporalmente hasta revisar consumidores y transición de dominios; no retirar DNS ni EasyPanel. Reversión por revert del merge. Siguiente: CI exacto, limpieza web de dominios y validación física.

## 2026-12-24 — Decisión vigente: APK única Alentó Pizza

Responsable aprueba unificación y reutilización del piloto Pizza. Sustituye decisión de dos aplicaciones y dominios separados. Origen único https://alentopizza.com, mismo paquete com.alentopizza.mobile.customer.pilot y firma existente, candidato 0.1.5-pilot code 6. Roles y autenticación web existentes; no duplicar negocio. Primera fase solo cambia origen, versión, pruebas de origen y CI del piloto. GPS nativo aún no integrado: validar transporte aislado antes de reutilizar servicio Kotlin y API canónica; permisos bajo demanda, detener al desactivar/revocar, conservar GPS web. BRIDGE_TIMEOUT 0.1.4 Pro confirmado físicamente incluso con permisos manuales; causa no confirmada. Pro y dominios anteriores quedan históricos, no retirar hasta inventario y validación; sin cambios main, DNS, DB o EasyPanel en esta fase. CI, firma, DAL raíz y prueba física pendientes; no afirmar APK operativa. Reversión por revert y build superior. Siguiente: verificar CI exacto, asociación raíz y navegación/roles; luego propuesta técnica del puente GPS.

## 2026-12-19 — Pro 0.1.2-pilot / código 3, componente GPS interno

Autorizados permisos de ubicación precisa/aproximada, servicio foreground location y notificaciones. Servicio interno no exportado, no sticky, notificación con detener, envío HTTPS a API existente con Bearer limitado, sin redirecciones ni reenvío de ubicaciones antiguas. Todavía NO conectado al flujo TWA ni solicita permisos en runtime: falta puente de origen verificado y activación por disponibilidad, renovación y pruebas. No firmar/instalar este candidato para validar GPS completo. Backend candidato PR #32 CI 50501666652 aprobado. CI Android pendiente. Sin cambios main ni infraestructura.


## 2026-12-19 — Pro: icono unificado, primer cambio autorizado

Responsable autorizó GPS nativo durante disponibilidad laboral y mismo icono de Clientes. Este commit únicamente cambia referencia del icono a alento_icon (blob idéntico a Clientes), versión 0.1.1-pilot code 2 y verificador de APK. Paquete y firma sin cambios. GPS aún no implementado: TWA no comparte automáticamente cookies con servicio nativo; endpoint /api/repartidor/location exige sesión staff y driverAvailable. Diseñar enlace autenticado revocable, reutilizar endpoint y validar parada/ubicación obsoleta antes de incorporar permisos. No guardar contraseñas ni copiar cookies. Main 62e5cf0, Quality CI 50441237149 success. Sin cambios web, DB o infraestructura; CI Android y firma/prueba física pendientes. Reversión por revert y build superior.


## Validación real Clientes 0.1.4 — 2026-12-15 (Bogotá)

Responsable reporta 9/9 correctas: actualización sin desinstalar, apertura automática, sin barra navegador, inicio, login exclusivamente WhatsApp, OTP, menú/carrito, persistencia sesión y recuperación conexión. Build 5, commit be0a1e9aab0c5af4ffc79d69c0389f7a3c8758b5; Android Customer Pilot CI #7 (49714528786) y Lab #16 (49714528785) success verificados. Artefacto 16960899188. Dominio clientes.alentopizza.com validado funcionalmente por responsable; Pro Google Maps previamente confirmado. Etapa migración Clientes cerrada para alcance probado; no se probaron pedidos reales, pagos ni Push. Siguiente: analizar Push Clientes por nuevo origen y reutilizar infraestructura existente, propuesta y aprobación antes de cambios funcionales. GPS nativo Pro pendiente. Sin cambios de producción en este registro.

## 2026-12-15 — migración Clientes 0.1.4-pilot

Aprobada por responsable. Web main 7852a9663e7312727579afea98794dae603e0c93, Quality CI del merge success (https://github.com/deswebgroup/alento-app/actions/runs/49711658676). Responsable confirma acceso web Clientes exclusivamente WhatsApp, Pro correo/contraseña e ingreso domiciliario; Google Maps volvió a cargar tras autorizar https://clientes.alentopizza.com/* y https://pro.alentopizza.com/* en Google Cloud. No se confirma por separado desaparición del error JS previo. HTTPS previamente validado en los tres hosts. Web general https://alentopizza.com conserva ambos accesos. APK Clientes 0.1.4-pilot (code 5) migra origen y home a https://clientes.alentopizza.com; mismo paquete, firma local, UI y permisos. DAL por host ya incluido en main. Pruebas unitarias de origen actualizado y rechazo de raíz/Pro; verificador APK actualizado. CI Android pendiente; sin build local ni despliegue adicional. Actualizar sobre APK existente con misma clave, no desinstalar; sesión y carrito del origen anterior no migran automáticamente. Pendientes prueba real TWA sin barra, WhatsApp exclusivo, apertura estable, offline/reconexión, sesión/carrito nuevo, Push y GPS nativo Pro. Reversión: revertir cambio de origen y emitir build con versionCode superior si necesario. No tocar DB, EasyPanel ni Google Cloud.

## Integración web autorizada — 2026-12-15 (Bogotá)

PR #26 fusionado con merge commit 7852a9663e7312727579afea98794dae603e0c93, main verificada. Candidato 8459595 con Quality CI #515 verde, sin conflictos ni migraciones nuevas. Reversión prevista: versión anterior 279f987. CI del merge pendiente de aparición; no desplegar hasta verde. Revisión directa POS y Push favorable, búsqueda global sin resultados, consumidores indirectos no exhaustivamente comprobados. Pendiente backup, despliegue manual EasyPanel, smoke tests web/roles y ambos pilotos. No se modificó infraestructura ni datos.

## TLS validado y candidato web — 2026-12-15 (Bogotá)

Responsable confirmó curl HTTPS sin omitir validación: HTTP 200 en raíz, clientes y pro (03:32 UTC del 16 dic). Fallo inicial ACME NXDOMAIN anterior a resolución DNS; ambos hosts resuelven desde servidor. No se confirma mecanismo exacto de reemisión. Quality CI #515 success para 8459595f045d9e90152cba5e8b2fec12c89a58ab, run 49708464843. Main 279f987 intacta. PR #26 abierto; revisión consumidores POS/Push pendiente: búsqueda de código no devolvió resultados, no equivale a ausencia de consumidores. Pendientes autorización específica de fusión, CI main, backup/reversión, despliegue manual y pruebas reales. No cambios funcionales ni infraestructura en este registro.

## Quality CI #514 aprobado — 2026-12-15

Verificado success del SHA 69f62347606041168008aacd7dc36d177717bd16, run https://github.com/deswebgroup/alento-app/actions/runs/49707637388; todos los pasos incluyendo regresión HTTP (25 casos adicionales) aprobados. Corrección DAL www validada en CI, no producción. Pendientes TLS, revisión final de consumidores y seguridad, autorización de fusión/despliegue y validación real. Sin cambios funcionales en este registro.

## Corrección DAL www

CI #513 falló en regresión HTTP 308 vs 200; demás controles aprobados. Corrección autorizada publicada en feat/mobile-access-isolation SHA 69f62347606041168008aacd7dc36d177717bd16: excepción exacta DAL en redirect www, seis pruebas adicionales de redirects, sin retirar pruebas. Nuevo CI pendiente. TLS, revisión final, fusión y despliegue pendientes; no modificar producción.

## DAL por dominio implementado

Rama feat/mobile-access-isolation, commit 3080615f308ad05e200d6b566fb4738e98402398, PR #26. Middleware entrega DAL específico por host; raíz/www/clientes conservan cliente, Pro usa huella recibida, desconocidos vacío. Cinco regresiones HTTP adicionales (19 casos en total). CI pendiente, TLS pendiente de validación, sin fusión ni despliegue. Próximo: comprobar CI, revisar consumidores/seguridad y TLS, solicitar autorización específica de fusión y despliegue. Cliente APK aún apunta a raíz; migración posterior.

## 2026-12-15 — firma Pro y dominios

Responsable completó firma local Pro y entregó huella pública SHA-256 EF:00:A8:B3:E2:66:58:CF:58:CF:55:52:38:60:80:D7:FC:AF:BD:67:78:14:B5:FC:A6:7D:45:1A:58:74:43:1D. Instalación aún no confirmada. Capturas del responsable muestran clientes.alentopizza.com y pro.alentopizza.com registrados en EasyPanel alento-app puerto 3000, DNS creados en Hostinger y ambos cargando tienda actual; Chrome indica conexión no segura. Let's Encrypt solicitado por responsable, TLS válido pendiente. No introducir credenciales. Pendiente DAL por host, revisión de aislamiento y autorización de fusión/despliegue; main y producción no modificados por asistente. Cliente actual conserva origen raíz hasta migración aprobada.

## Pro 0.1.0 — APK unsigned disponible

SHA 6bdb6978f978ef518a50a97a96d78709310c0302: Android Pro Pilot CI #3 (49703288282) y Lab #15 (49703288253) success verificados. Artefacto alento-pro-pilot-unsigned ID 16956840713 no expirado. Icono oficial integrado. Siguiente: descargar ZIP, firmar localmente con sign-pilot.ps1 y clave Pro separada, compartir únicamente PILOT-FINGERPRINT.txt, instalar y verificar icono. Login bloqueado hasta configurar origen y DAL con autorización; sin despliegue ni fusión. Firma e instalación pendientes.

## Icono oficial Pro

Responsable aprobó y subió PNG blanco/rojo sobre negro en c7b36a4. Pro CI #2 (49702734267) falló en mergeReleaseResources por nombre con mayúsculas y espacios; Lab #14 (49702734285) aprobado. Se renombra por blob sin alterar imagen a alento_pro_icon.png y se referencia en manifest Pro. Sin cambios cliente, permisos ni infraestructura. Nuevo CI pendiente; no instalar hasta verde.

## Piloto Pro 0.1.0 — implementación inicial

Aprobado. Módulo proPilot, ID com.alentopizza.mobile.pro.pilot, code 1, entrada fija https://pro.alentopizza.com/, DAL obligatorio, sin fallback, GPS ni bridge. PNG oficiales compartidos provisionalmente con texto PRO. LAB y cliente intactos. CI Android Pro Pilot CI compila y verifica APK unsigned; firma local clave piloto Pro separada, no Play. Dominio/DAL no habilitados, login real pendiente. PR web #26 CI #512 aprobado, sin fusionar. CI Android pendiente; APK no confirmada. Pendientes identidad definitiva, pruebas reales, dominios y seguridad restante.

## Quality CI #512 aprobado — regresión HTTP

PR #26, SHA e5056b3f6117c09c15141bbe20c7f8c56d6539bd, run https://github.com/deswebgroup/alento-app/actions/runs/49701094030 confirmado success, incluido paso HTTP con 14 casos nuevos. CI #511 también aprobado. Pendientes emisión OTP real, renovación, inventario/consumidores restantes, proxy TLS/DAL y piloto Pro. Sin fusión ni despliegue. Próximo: preparar piloto Pro en rama móvil y validar ambos orígenes con autorización de infraestructura.

## Secuencia aprobada — piloto Pro antes de validar aislamiento

El responsable confirma que aún no existe una aplicación Pro operativa para pruebas. La etapa de separación no se considerará validada hasta disponer de ambos pilotos Android instalables y probar accesos, roles, sesiones, cierre de sesión y navegación en dispositivo real. Orden actualizado: implementar separación web en rama aislada; preparar piloto Pro con identidad y acceso laboral obligatorio (propuesta visual y aprobación específica antes de código Android); habilitar orígenes de prueba con autorización de infraestructura; validar ambos pilotos y web; Push cliente; pedidos/pagos; completar Pro y GPS nativo; Push operativo; Play. GPS y permisos nativos quedan fuera del piloto inicial. Reutilizar laboratorio existente cuando sea compatible. No exigir firma definitiva Play para pruebas. No se ha creado todavía rama de separación ni APK Pro. Main permanece intacto. Esta secuencia sustituye órdenes anteriores incompatibles.

## Requisitos funcionales aprobados — separación y GPS Pro

Responsable aportó capturas de 0.1.3: franjas, logo, botón único y carga visibles; complementan 9/9 pruebas. Texto técnico de carga queda como mejora futura no implementada. Alentó Pizza abre tienda y solo ofrece OTP cliente; Alentó Pro abre login laboral obligatorio si no hay sesión válida, nunca tienda, y con sesión válida dirige según rol; web general conserva comportamiento actual. GPS nativo es esencial para seguimiento de pedidos con pantalla apagada o app minimizada, limitado a actividad laboral autorizada, con indicador, permisos, parada y gestión de desconexión. Main 279f987: POST /api/repartidor/location exige DRIVER/DISPATCH activo y disponible, escribe última posición y source WEB; extensión nativa debe revisar contrato, autenticación, vigencia de datos y regla AGENTS vigente, sin duplicar persistencia ni seguimiento. No se ha aprobado cambio de infraestructura ni implementación GPS. Subdominios clientes/pro son arquitectura candidata; validar aislamiento de cookies, rutas y API, host confiable, CSRF, carrito y DAL antes de implementar. Siguiente: propuesta técnica acotada de separación y pruebas en rama aislada. Sin cambios productivos.

## Validación piloto 0.1.3 — 2026-12-16

Commit 70026f5: Android Customer Pilot CI 49690574606 aprobado tras reintento por HTTP 429 de Maven Central; Android Lab CI 49690572896 aprobado. Responsable reporta 9/9 pruebas reales: actualización sin desinstalar, apertura automática online, fondo decorativo, botón redondeado, ausencia de fallback navegador, arranque offline, reconexión automática, carrito y sesión conservados, atrás sin bucles. Evidencia declarada por responsable; capturas visuales 0.1.3 revisadas posteriormente. Sin pruebas de pedidos/pagos, Push ni aislamiento staff. Siguiente etapa: analizar separación de accesos cliente/Pro/web, aprobar arquitectura antes de modificar auth o infraestructura. Main y EasyPanel sin cambios.

## 2026-12-16 — Piloto 0.1.3 y separación de accesos

Responsable confirmó icono y pantalla de reconexión de 0.1.2 mediante capturas; CI piloto 49687836504 y LAB 49687836418 success. Aprobó retirar fallback navegador y decoración roja/negra. 0.1.3 code 4 conserva PNG, DAL, firma y recuperación; fondo diagonal nativo, botón redondeado, tipografía sans-serif. Decoración simplificada a diagonales, sin ilustraciones adicionales para preservar legibilidad y PNG original. CI y prueba real pendientes. Reversión mediante versión anterior con código superior.

Requisito obligatorio antes de Push: Alentó Pizza solo WhatsApp/OTP, Alentó Pro solo correo/contraseña, web/PWA general conserva ambos. No confiar en UA ni parámetro como autorización. Main 279f987: /login unificado, / y /cuenta priorizan staff; auth.ts cookies host-only separadas, TWA comparte navegador. Evaluar orígenes clientes/pro separados frente a alternativas, impacto cookies/carrito/Push/DAL/SEO y rutas/API, sesiones cruzadas y roles. No DNS, EasyPanel, main ni cambios auth autorizados en esta etapa. Propuesta técnica detallada y aprobación específica antes de implementar. GPS Pro debe reutilizar /api/repartidor/location y reglas existentes, revisar AGENTS antes de extensión nativa. Orden: 0.1.3, separación, Push cliente, pedidos/pagos, Pro, GPS, Push operativo, Play.

## 2026-12-15 — Identidad nativa 0.1.2 aprobada

Responsable reportó OTP real por Make, perfil e historial, carrito, persistencia de sesión y logout efectivo tras reapertura (10/10 en su dispositivo). Aislamiento staff y efectos de contactos aún pendientes. Aprobó icono circular y logo completo originales, negro/rojo/blanco y apertura automática. Recursos PNG aportados en be07e7b, reubicados por SHA sin redibujar. Rojo web #e51c11 y oscuro #b8140c para contraste. Launcher verifica red validada y DAL antes de TWA; espera red en primer plano, reintento y fallback explícito, cierre al regresar de TWA; no cambia web, cookies, ID, firma, Make ni infraestructura. ACCESS_NETWORK_STATE explícito (ya permitido por verificador), sin permisos sensibles. VersionCode 3. CI y pruebas reales pendientes; validar arranque, atrás, cambio WhatsApp, pérdida de red inicial y recuperación, sesión y carrito. Reversión mediante compilación de versión anterior con código superior. No publicar Play ni desplegar EasyPanel.

## 2026-12-15 — Piloto 2B validado por responsable; entrada a inicio aprobada

Main 279f987, [Quality CI #507](https://github.com/deswebgroup/alento-app/actions/runs/49679352822) success verificado. Responsable desplegó manualmente y mostró JSON DAL en dominio oficial y APK instalada con menú sin barra de navegador; reportó navegación, carrito hasta finalizar sin enviar pedido, cierre/reapertura y aparente persistencia del carrito. No acredita autenticación, pagos, Push, cabeceras HTTP ni salud completa de módulos operativos. Aprobó cambiar entrada fija de /menu a /, tanto TWA como fallback, conservando launcher técnico, relación DAL, ID, firma y permisos. Versión 0.1.1-pilot code 2, test de URL y verificador de APK actualizados. Sin cambios main, EasyPanel, DB ni LAB. CI Android pendiente; instalar actualización firmada con misma clave sin desinstalar tras CI verde. Validar inicio, navegación, carrito y reapertura sin login ni envío. Reversión funcional: nueva compilación con entrada anterior y versionCode superior si ya instalada. No fusionar ni publicar Play.

Estado 2026-12-14: laboratorio, sin publicación. Java 17, Gradle 8.13, AGP 8.13.2, Kotlin 2.2.21, AndroidX Browser 1.9.0, compile/target SDK 36 y min SDK 26 son elecciones iniciales para el prototipo; revalidar normativa y compatibilidad antes de publicar. CI de Android separado del Quality CI web, sin acceso a producción. APK debug deshabilitado por defecto, no AAB de lanzamiento. No registrar nombres de paquete definitivos todavía.

Ver android/README.md para comandos y prueba DAL. Los artefactos debug se descargan del workflow Android Lab CI si concluye exitosamente. No compartirlos con clientes. Para prueba conectada se requiere una compilación deliberada y un origen de laboratorio aprobado. Las huellas de firma debug pueden variar por máquina; obtenerlas del APK exacto con apksigner verify --print-certs. No reutilizar claves debug para producción.

Previo a publicación: confirmar cuenta Play, elegir distribución pública de clientes y restringida/interna según elegibilidad de personal, identificadores permanentes, Play App Signing, firma de carga protegida, AAB, políticas/SDK vigentes, privacidad/seguridad de datos, permisos, eliminación de cuenta y acceso de revisión; verificar certificados DAL de Play y pruebas reales. Publicación manual autorizada. La web seguirá actualizándose desde EasyPanel; cualquier cambio web deberá conservar compatibilidad y políticas Play. Una versión nativa exige CI Android y nuevo AAB. No se altera la rutina de despliegue web.

Continuidad y resultados vigentes: [MOBILE_CHECKLIST](MOBILE_CHECKLIST.md). El CI #1 falló antes de Gradle; el ajuste de setup-android v4.0.4 requiere verificar el nuevo CI antes de afirmar compilación o APK.

## Fase 2A aprobada

Se mantiene variante bloqueada y se prepara variante conectada de laboratorio, sitio estático aislado y DAL con certificados del mismo artefacto. El CI debe aprobar antes de instalar o desplegar el sitio. El responsable configura DNS/HTTPS y servicio independiente siguiendo [MOBILE_LAB_DEPLOYMENT](MOBILE_LAB_DEPLOYMENT.md). No hay autenticación ni operaciones reales; el ping/pong no otorga identidad. Estado vigente en MOBILE_CHECKLIST.

## Resiliencia del CI (2026-12-15)

setup-gradle v6 usa caché básica con escritura en la rama experimental; Gradle sigue en 8.13. Los dos builds se ejecutan mediante android/ci/gradle-retry.sh, con hasta tres intentos solo ante HTTP 429 y sin suprimir fallos. Cambios exclusivos en JS/HTML/test del puente se validan con Android Lab Site Patch y conservan certificados CI #4. El CI integral sigue siendo obligatorio para cambios nativos. No utilizar APK nuevos con DAL anterior. Ver MOBILE_CHECKLIST para estado real y pruebas.

## Revisión de reconexión 2A.2

Los APK conectados de esta revisión son 0.3.0-lab-connected (versionCode 3); ambos IDs LAB permanecen. Sitio 2A.2 y APK deben proceder del mismo CI integral. El workflow de parche legado empaqueta únicamente 2A.1/versionCode 2; para 2A.2 ejecuta pruebas web sin publicar ZIP incompatible. Futuros parches web necesitan definir y aprobar una base de artefacto coherente antes de publicar. Ver MOBILE_LAB_DEPLOYMENT y checklist para estado vigente.

## Parche web 2A.3

Base aprobada CI #7 (24da599), no CI #4. Workflow Site Patch exige compatibilidad byte a byte de árbol Android salvo JS/HTML/test puente, y copia DAL original. No genera APK; usar únicamente con APK 0.3.0-lab-connected CI #7. Para otro cambio nativo, definir nueva pareja APK/sitio y firma; no reutilizar este ZIP indiscriminadamente.

## Piloto público 2B

APK unsigned de Android Customer Pilot CI, ID temporal com.alentopizza.mobile.customer.pilot. Firmar fuera del CI con clave de prueba exclusiva; no reutilizar debug ni clave Play. Instrucciones en android/pilot/README.md. Solo huella pública para propuesta DAL, no publicar JSON automáticamente. No usar para clientes reales ni distribuir por Play.
