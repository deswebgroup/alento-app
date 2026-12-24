# Handoff y continuidad del proyecto

## 2026-12-24 — Decisión vigente: APK única Alentó Pizza

Responsable aprueba unificación y reutilización del piloto Pizza. Sustituye decisión de dos aplicaciones y dominios separados. Origen único https://alentopizza.com, mismo paquete com.alentopizza.mobile.customer.pilot y firma existente, candidato 0.1.5-pilot code 6. Roles y autenticación web existentes; no duplicar negocio. Primera fase solo cambia origen, versión, pruebas de origen y CI del piloto. GPS nativo aún no integrado: validar transporte aislado antes de reutilizar servicio Kotlin y API canónica; permisos bajo demanda, detener al desactivar/revocar, conservar GPS web. BRIDGE_TIMEOUT 0.1.4 Pro confirmado físicamente incluso con permisos manuales; causa no confirmada. Pro y dominios anteriores quedan históricos, no retirar hasta inventario y validación; sin cambios main, DNS, DB o EasyPanel en esta fase. CI, firma, DAL raíz y prueba física pendientes; no afirmar APK operativa. Reversión por revert y build superior. Siguiente: verificar CI exacto, asociación raíz y navegación/roles; luego propuesta técnica del puente GPS.

## 2026-12-19 — Pro 0.1.4: recuperación del puente

Responsable confirma despliegue web anterior y fallo físico sin canal GPS; autoriza corrección. Reintentos acotados de solicitud de canal por navegación, confirmación BRIDGE_ACK/BRIDGE_CONFIRMED y diagnóstico de resultados sin credenciales. Mismo paquete y firma, versionCode 5. Requiere web compatible, CI y prueba física; no confirma GPS operativo. Reversión por revert y nueva APK con código superior. Sin cambios Clientes, DB o infraestructura.

## 2026-12-19 — Pro 0.1.3 piloto

Prueba física 0.1.2: acceso y sesión única correctos; activación falla sin permisos. Autorizada corrección: marcador de entrada nativa y repetición acotada de saludo por canal verificado; web main 2bdcb7b captura puerto temprano. Versión 4, mismo paquete y firma. Pendiente CI, despliegue web y pruebas físicas; no afirmar GPS operativo. Reversión mediante revert; no modificar Clientes.


## 2026-12-19 — Renovación GPS Android

Servicio consume renewedToken únicamente en respuesta HTTPS 200 de API fija; detiene ante 401/403/404/409. Credencial en memoria. Backend candidato 37e5d143. CI pendiente; falta validación física del canal, ciclo de vida y renovación. No instalar todavía.


## 2026-12-19 — Comandos GPS y consentimiento Android (candidato parcial)

Canal verificado acepta GPS_START y GPS_STOP v1; actividad interna solicita ubicación precisa y notificaciones con consentimiento explícito antes de iniciar servicio foreground. Falta extremo web, confirmación de primera coordenada aceptada y pruebas de ciclo de vida. CI pendiente. No instalar ni desplegar.


## 2026-12-19 — Canal Pro verificado, fase parcial

Doble validación DAL y saludo postMessage versionado; verificador exige PostMessageService. Pendientes comandos, permisos runtime y confirmación GPS. No instalar ni desplegar. CI pendiente. Backend PR #32 CI #538 aprobado.


## 2026-12-19 — Pro 0.1.2-pilot / código 3, componente GPS interno

Autorizados permisos de ubicación precisa/aproximada, servicio foreground location y notificaciones. Servicio interno no exportado, no sticky, notificación con detener, envío HTTPS a API existente con Bearer limitado, sin redirecciones ni reenvío de ubicaciones antiguas. Todavía NO conectado al flujo TWA ni solicita permisos en runtime: falta puente de origen verificado y activación por disponibilidad, renovación y pruebas. No firmar/instalar este candidato para validar GPS completo. Backend candidato PR #32 CI 50501666652 aprobado. CI Android pendiente. Sin cambios main ni infraestructura.


## 2026-12-19 — Pro: icono unificado, primer cambio autorizado

Responsable autorizó GPS nativo durante disponibilidad laboral y mismo icono de Clientes. Este commit únicamente cambia referencia del icono a alento_icon (blob idéntico a Clientes), versión 0.1.1-pilot code 2 y verificador de APK. Paquete y firma sin cambios. GPS aún no implementado: TWA no comparte automáticamente cookies con servicio nativo; endpoint /api/repartidor/location exige sesión staff y driverAvailable. Diseñar enlace autenticado revocable, reutilizar endpoint y validar parada/ubicación obsoleta antes de incorporar permisos. No guardar contraseñas ni copiar cookies. Main 62e5cf0, Quality CI 50441237149 success. Sin cambios web, DB o infraestructura; CI Android y firma/prueba física pendientes. Reversión por revert y build superior.


## 2026-12-15 (Bogotá) — Corrección CI #517 de Push individual

PR #27, CI #517 (https://github.com/deswebgroup/alento-app/actions/runs/49718058006) falló TS2345 por requestId nullable en testIndividual. Dependencias, Prisma, migraciones efímeras, consistencia y lint aprobados; tests, build y regresión HTTP omitidos. Responsable autorizó corregir exclusivamente tipo string | null. Commit web 5868aea4c06bc40ca52edb6976fee00832888fb8 publicado y verificado en feat/push-targeted-delivery; Nuevo Quality CI run 49718507838 (in_progress, sin conclusión) al consultar. Sin pruebas locales, envío real, fusión ni despliegue. Main conserva 7852a966. Sin cambios Android, DB ni infraestructura. Próximo: verificar CI exacto y revisión de integración, solicitar autorización específica de fusión y validar en producción únicamente dispositivo propio. Revert de corrección en rama candidata si necesario.


## 2026-12-15 (Bogotá) — Push Clientes: candidato de selección individual

Responsable reportó activación de Push en APK Clientes 0.1.4, permiso Android concedido y suscripción visible en centro administrativo (Android/Chrome estimado, no identifica instalación TWA). Recepción aún no verificada. Aprobó clientes específicos y prueba individual. Candidato web publicado en feat/push-targeted-delivery, SHA 390adfb74f7301a73161f838f3b14f00278b7936, PR #27 https://github.com/deswebgroup/alento-app/pull/27. Quality CI https://github.com/deswebgroup/alento-app/actions/runs/49718058006 en curso al consultar; no fusionado, no desplegado. Reutiliza Web Push; confirmación exacta de IDs, consentimiento comercial, ADMIN, prueba individual de cuenta verificada y auditoría separada; sin migraciones ni nueva APK. Límites selección 50 clientes/500 suscripciones. Sin envío real. Siguiente: verificar CI y revisión de integración/visual, autorización específica de fusión y despliegue manual; seleccionar solo dispositivo propio y confirmar recepción abierta/minimizada/cerrada con autorización. Luego pedidos/pagos, validación Pro y GPS conforme a AGENTS. Main conserva 7852a966; no fusionar rama móvil.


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

## Quality CI #510 aprobado

PR #26, SHA web 0a82a23afa9c25aef03cd9504b9775e69877ed02, run https://github.com/deswebgroup/alento-app/actions/runs/49698795570 confirmado success. Protección de handlers excluidos cocina y public-home-admin publicada y CI aprobado. Pendientes APIs mixtas, pruebas HTTP aislamiento, proxy y APK Pro. Sin fusión ni despliegue.

## Sesiones por audiencia y API inicial

PR #26, commit web 8ed98017f185602dc3bdae4298d606c03bb820e0. Audiencia firmada por entorno, legacy solo web, validación en auth y middleware, renovación conserva audiencia. Bloqueo APIs staff protegidas en cliente con excepciones públicas; protección inicial de mutaciones cross-origin. Pendientes: handlers excluidos, APIs mixtas/públicas, proxy Host, pruebas HTTP y APK. No se afirma aislamiento completo. CI al consultar: []. Sin despliegue ni fusión.

## Quality CI #508 aprobado

PR borrador #26, commit web 42af086020412f4a7a99da2a180af0443c73a033. Run https://github.com/deswebgroup/alento-app/actions/runs/49695940517: dependencias, Prisma, migraciones efímeras, consistencia, lint, TypeScript, tests, build y regresión HTTP cocina aprobados. No equivale a aislamiento integral ni validación productiva. Pendientes API, proxy/CSRF, DAL, carrito, piloto Pro y pruebas reales. No fusionar ni desplegar.

## PR de separación web

PR borrador #26 https://github.com/deswebgroup/alento-app/pull/26, head 42af086020412f4a7a99da2a180af0443c73a033, base main 279f987. Abierto para CI y revisión; no fusionar ni desplegar. CI al consultar: [{"id":49695940517,"status":"queued","conclusion":null}]. Pendientes de aislamiento API, integración y piloto Pro permanecen. No se ejecutaron pruebas locales.

## Separación web — política inicial de páginas publicada

Rama feat/mobile-access-isolation, commit 42af086020412f4a7a99da2a180af0443c73a033. Bloqueo de páginas comerciales en Pro y operativas en cliente; cuenta cliente ignora sesión staff. Pruebas unitarias añadidas, CI sin ejecución registrada al consultar. No desplegar: falta aislamiento exhaustivo de APIs, proxy/CSRF, integración, carrito, DAL y piloto Pro. Main intacto. Siguiente: completar revisión de handlers y habilitar CI de rama antes de pruebas reales.

## Separación de accesos — implementación parcial publicada

Rama web feat/mobile-access-isolation, commit 0a51cdc7490977661fa5b69a983f04a632323d70 desde main 279f987. Contexto por host exacto, login compartido fijo, raíz Pro con login obligatorio o módulo por rol, raíz cliente sin prioridad staff, bloqueo de APIs de autenticación cruzada. Pruebas unitarias añadidas; CI no confirmado. No es aislamiento completo: inventario y política rutas/API, proxy/CSRF, carrito, DAL, SEO y pruebas integración pendientes. No desplegar. Siguiente: completar aislamiento y preparar piloto Pro. Main y EasyPanel intactos.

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

## 2026-12-15 — Piloto 0.1.1 validado en dispositivo; análisis OTP

Responsable confirmó 7/7 pruebas de actualización, inicio oficial sin barra, menú, carrito persistente y reapertura; adicionalmente pérdida de red, aviso y recuperación automática en página activa (10 comprobaciones reportadas, no offline completo). Capturas de launcher e inicio aportadas. CI piloto 49682133766 y LAB 49682133812 success para 67f2bb4. Main 279f987 intacto. Aprobó cierre documental y análisis de autenticación, no envío real OTP aún. Código main confirma /login, request-code y verify-code, Make vía whatsappAuth, OTP seis dígitos/10 min/5 intentos, rate limits, cookie cliente separada de staff. Verificación escribe CustomerAuthCode/CustomerAccount, puede crear Customer y llama sendCustomerContactWebhook; requiere autorización específica para prueba real. Home y /cuenta redirigen a área interna si existe sesión staff; TWA puede compartir cookies Chrome. Proponer prueba con número propio de cliente existente y navegador sin sesión staff, sin pedidos/push, comprobar OTP, perfil, reapertura y logout. No modificar Make, web, APK ni infraestructura. Pendiente autorización de efectos reales, verificar contrato contact webhook y cierre de sesión antes de prueba. Cabeceras DAL y salud operativa completa aún no verificadas. No cerrar fase auth ni publicar Play.

## 2026-12-15 — Piloto 2B validado por responsable; entrada a inicio aprobada

Main 279f987, [Quality CI #507](https://github.com/deswebgroup/alento-app/actions/runs/49679352822) success verificado. Responsable desplegó manualmente y mostró JSON DAL en dominio oficial y APK instalada con menú sin barra de navegador; reportó navegación, carrito hasta finalizar sin enviar pedido, cierre/reapertura y aparente persistencia del carrito. No acredita autenticación, pagos, Push, cabeceras HTTP ni salud completa de módulos operativos. Aprobó cambiar entrada fija de /menu a /, tanto TWA como fallback, conservando launcher técnico, relación DAL, ID, firma y permisos. Versión 0.1.1-pilot code 2, test de URL y verificador de APK actualizados. Sin cambios main, EasyPanel, DB ni LAB. CI Android pendiente; instalar actualización firmada con misma clave sin desinstalar tras CI verde. Validar inicio, navegación, carrito y reapertura sin login ni envío. Reversión funcional: nueva compilación con entrada anterior y versionCode superior si ya instalada. No fusionar ni publicar Play.

## 2026-12-15 — Firma piloto y asociación publicada en main

Responsable completó firma local con certificado exclusivo de prueba; APK alento-pizza-pilot.apk, huella pública B9:BD:72:9B:0F:EE:7C:E8:6D:C5:04:21:67:46:47:9D:37:EE:B3:7D:97:E5:E4:06:B3:EF:64:E1:6F:C7:B3:3C. Consulta productiva HTTPS 404 tras recuperación de conectividad. Aprobó asociación y confirmó autodespliegue deshabilitado. Main publicado en [279f987](https://github.com/deswebgroup/alento-app/commit/279f987d7e6b6c7b3c8ca5c29127c686d35332b9), únicamente JSON DAL y documentación. JSON leído y validado estructuralmente; Quality CI aún no confirmado. No desplegar hasta CI verde exacto; responsable despliega manualmente solo alento-app, verificar HTTP 200 JSON sin redirección y menú web, luego instalar APK existente y validar TWA supervisada sin login/pedidos/push. No repetir firma ni instalar herramientas. Sin fusión, sin cambios Android funcionales ni infraestructura. Próximo paso: CI web y validación productiva; reversión por revert y despliegue manual tras CI.

## 2026-12-15 — CI piloto 2B aprobado; Android Studio instalado por responsable

[Android Customer Pilot CI](https://github.com/deswebgroup/alento-app/actions/runs/49613925345) del SHA `be0ef40674a12866f914be7350e6911fc795af12` success, [artefacto unsigned](https://github.com/deswebgroup/alento-app/actions/runs/49613925345/artifacts/16916061129) disponible. CI LAB paralelo 49613925115 también success; no instalar sus APK porque el sitio LAB sigue en 2A.3 con CI #7. Responsable muestra Android Studio instalado en Windows y pide evitar pasos definitivos de firma hasta publicación. Se aclara que Android exige firma incluso para APK de prueba; conservar plan de clave local exclusiva de piloto, no clave de Play ni certificado debug público. Firma definitiva, ID de producción y Play Console se reservan para publicación. En Android Studio no crear proyecto; SDK Manager > SDK Tools > Show Package Details > Android SDK Build-Tools 35.0.0; descargar artefacto y usar sign-pilot.ps1 de ese mismo paquete una sola vez para crear clave de prueba, después reutilizarla. Compartir solo huella pública. Sin DAL productivo, se puede probar fallback Custom Tab, pero no acreditar TWA a pantalla completa. Asociación oficial requiere propuesta y aprobación separadas. No se ha firmado ni instalado piloto, ni modificado main, infraestructura, datos o código funcional. Registro documental de CI del alcance previamente aprobado.

## 2026-12-15 — Fase 2B aprobada: piloto público Android, preparación sin asociación productiva

Responsable aprobó propuesta 2B (piloto clientes, catálogo real, sin depender del puente y sin operaciones reales). Base móvil 7f7b684bcfddddfa74ca42aadbd7a7e6ee0e92c5, main 2203efd7cee4c1c27e3639d41fd1f7e0518b1d51 [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969), CI LAB #7 y parche 2A.3 aprobados, fallo de recarga de puente pendiente, PR #22/#21/#5 intactos. Se añade módulo :pilot independiente de :core LAB, con mismo stack AndroidX/Gradle, ID temporal com.alentopizza.mobile.customer.pilot (no ID Play definitivo), versión 0.1.0-pilot release sin firma de CI, debug deshabilitado. Launcher técnico reutiliza patrón visual LAB, no rediseña web. Entrada fija https://alentopizza.com/menu; exige relación handle_all_urls para TWA, fallback explícito Custom Tab con barra de navegador, sin use_as_origin, postMessage, filtros VIEW, permisos sensibles ni URLs de entrada arbitrarias. No concede identidad/roles. Navegación web normal no es técnicamente solo lectura; prueba supervisada sin login, confirmar pedidos, activar Push ni permisos. Usar navegador sin sesiones previas; /menu usa caché local/cart/analítica y muestra prompt Push existente; no afirmar cero efectos secundarios técnicos. Alentó Pro interno pendiente de revisión específica de cookies/roles. No cambia código web ni el LAB desplegado.

CI separado Android Customer Pilot CI compila, ejecuta JUnit/lint y valida ID, versión, permisos y manifiesto del APK unsigned; firma local por propietario con Android SDK/keytool/apksigner, clave de prueba exclusiva y estable fuera del repo, nunca subirla/contraseña a chat/GitHub. Incluye helper PowerShell para Windows, verifica hashes, genera APK firmado y huella pública + borrador JSON DAL mínimo; requiere Android Studio/JBR y Build Tools 35.0.0 locales. No se ha ejecutado firma ni verificado APK real todavía. No se crea asociación productiva: falta huella exacta, verificar DAL existente/HTTPS y proponer cambio puntual public/.well-known/assetlinks.json sobre main vigente, preservando asociaciones si existiesen, pruebas web/CI y autorización específica antes de publicar/desplegar. Fallback navegador no acredita TWA validada. CI LAB puede activarse por incorporación de módulo; no usar artefactos nuevos LAB, conservar 2A.3 + CI #7. Reversión: revertir módulo/workflow/docs; cuando haya DAL productivo, retirar solo asociación piloto con aprobación y desplegar. No se alteran main, EasyPanel, DNS, datos, permisos, Service Worker ni producción. Antes de publicar: ocho verificaciones estáticas del alcance/manifiesto/flujo y ocho comprobaciones aisladas de PilotTarget con kotlinc/JVM aprobadas (copia del helper, no Activity ni AndroidX). PowerShell no disponible en entorno de revisión, script no ejecutado. CI pendiente al publicar; no declarar instalación/validación. Próximo: CI piloto verde, firma local, obtener solo huella pública, preparar asociación y validación real. Fuentes https://developer.chrome.com/docs/android/trusted-web-activity/integration-guide y https://developer.android.com/tools/apksigner .

## 2026-12-15 — 2A.3: recuperación de red confirmada en escenario probado; recarga completa pendiente

Responsable reporta apertura TWA, repetición, desconexión (aviso sin Internet), restauración de red y repetición nuevamente correctas. Las tres capturas muestran revisión 2A.3; primera Alentó Pizza Clientes, protocolo v2 confirmado, intento 1/3; segunda canal suspendido, 0/3; tercera tras gesto de recarga hacia abajo recibe puerto, pero agota 3/3 sin respuesta Kotlin. No extrapolar a desconexión prolongada, otras versiones, ambos paquetes individualmente o a recuperación tras destruir sesión; no se registra versión real APK/Chrome. Prueba de red en escenario reportado aprobada, recarga completa fallida, no cierre total de 2A.3. El código LabActivity solicita canal tras NAVIGATION_FINISHED y requiere estado READY y sesión DAL; lab.js invalida puerto al pagehide. Sin logs de callbacks/resultado de postMessage no se distingue fallo de navegador de máquina de estados propia. Reporte externo de regresión similar en Chrome 150 tras recarga: https://github.com/venata1234345/ccb-postmessage-repro (referencia crbug 533785362, no se pudo abrir issue original), no causa confirmada en dispositivo del responsable. Fuente oficial sobre canal: https://developer.chrome.com/docs/android/post-message-twa . No desactivar DAL ni bajar versión de Chrome.

Decisión propuesta: no encadenar nuevos parches a ciegas; conservar 2A.3 como referencia y registrar defecto de recarga como pendiente no bloqueante de navegación pública si se aísla el puente. Mitigación LAB opcional (pendiente aprobación): overscroll-behavior-y: contain en raíz para evitar recarga accidental por gesto, conservar desplazamiento y Repetir prueba; no soluciona recargas reales. Fuente https://developer.chrome.com/blog/overscroll-behavior/ . Diagnóstico posterior con navegador/Android exactos, logs de NAVIGATION_STARTED/FINISHED, onMessageChannelReady y códigos de postMessage; garantizar degradación segura si puente indisponible. No activar capacidades nativas críticas sin resolver/probar.

Propuesta 2B pendiente de aprobación específica: adelantar piloto público real con firma de prueba estable separada de debug efímera, paquete piloto, DAL handle_all_urls mínimo para dominio oficial (sin use_as_origin hasta necesidad probada), lanzamiento /menu sin depender de ping/pong, fallback web y actualización controlada. Main src/app/page.tsx redirige a área interna si hay sesión staff; /login unificado y middleware/roles existentes siguen autoridad. Cookies pueden compartirse en Chrome; no asumir que dos paquetes aíslan sesiones. Primer piloto de navegación supervisada sin iniciar sesión ni confirmar pedidos, en contexto de navegador limpio; web normal no es técnicamente solo lectura, no presentarla como sandbox. Si se exige garantía de solo lectura, diseñar superficie específica y controles server-side antes de acceso, no ocultar botones. Alentó Pro interno después de revisar sesiones y permisos, con rol/entorno de prueba autorizado; no usar admin real para piloto. No publicar certificado debug en producción ni modificar global middleware, Service Worker, Prisma, datos o infraestructura en esta fase de análisis. Revisión de firma/DAL, visual/alcance y CI web/móvil antes de despliegue autorizado; rollback de asociación y piloto. Offline en paralelo posteriormente.

Main 2203efd [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969); [CI #7](https://github.com/deswebgroup/alento-app/actions/runs/49602821547) y [Site Patch 2A.3](https://github.com/deswebgroup/alento-app/actions/runs/49609001941) aprobados; PR #22/#21/#5 intactos. No se modifica código funcional, APK, main, EasyPanel ni producción. Registro de resultados del alcance ya aprobado; no activa CI por filtros. Próxima acción: aprobar diseño de piloto 2B y mitigación LAB si se desea; registrar versión Chrome y validar ambas audiencias. No desplegar ni asociar dominio oficial sin aprobación específica.

## 2026-12-15 — Parche 2A.3 aprobado por CI; instalación pendiente

[Android Lab Site Patch](https://github.com/deswebgroup/alento-app/actions/runs/49609001941) del SHA `cb3b3f42b394dc2749aff32876163f0778148c4a` finalizó success. Job 152772811799: pruebas Node servidor/puente, compatibilidad de árbol Android con CI #7, descarga de artefacto original, verificación de integridad y certificado, conservación DAL, validación HTTP/no-store/JS, aislamiento y publicación aprobadas. [Artefacto lab-site-ci7-patch](https://github.com/deswebgroup/alento-app/actions/runs/49609001941/artifacts/16911669549), 5895 bytes; no expirado al verificar. No se descargó ni desplegó desde asistente. Responsable: descargar ZIP externo, extraer lab-site.zip, verificar SHA256SUMS.txt, subir solo a app_alento/mobile-lab e implementar. Conservar APK conectados 0.3.0 del CI #7 y sus firmas; no reinstalar ni cambiar DNS/SSL/puerto. Comprobar marca 2A.3, protocolo v2 confirmado y número de intentos, repetir pérdida prolongada/restauración y recarga por gesto; si falla, usar fallback launcher y registrar versión/revisión/mensaje. Rollback: ZIP 2A.2 del CI #7. Prueba real aún pendiente; no afirmar recuperación completa. Siguiente: preparar alcance visual/técnico de integración 2B controlada de navegación real, con firma estable, DAL, roles y degradación segura; no esperar desarrollo offline completo. No autoriza cambios productivos, pedidos ni fusión. Main 2203efd7cee4c1c27e3639d41fd1f7e0518b1d51 intacto. Registro documental, no activa CI por filtros.

## 2026-12-15 — Ajuste 2A.3 aprobado; integración real adelantada

El responsable aprobó 2A.3 y delegó el orden de desarrollo; sugiere probar cuanto antes la web oficial. Decisión: intentar primero parche web mínimo compatible con APK 0.3.0 CI #7, sin recompilar Kotlin ni alterar DAL. Base móvil `01a45e8a92f6b9ec7452e823b048161e526c7f55`, main 2203efd [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969); [CI #7](https://github.com/deswebgroup/alento-app/actions/runs/49602821547) aprobado para 24da599. PR #22/#21/#5 intactos. Kotlin ya acepta ping v2 con nonce tras canal listo, por lo que el saludo puede ser informativo. Web 2A.3 inicia desafío al recibir puerto de origen permitido, con hasta tres intentos de 4 s cada uno y nonce nuevo por intento; no confirma por saludo/puerto, solo pong exacto vigente y audiencia permitida. Conserva rechazo de eventos/orígenes ajenos, puertos duplicados, respuestas obsoletas, offline invalida prueba, pagehide libera canal, fallback al launcher. Si el callback nativo no llega o Chrome destruye sesión, el parche no puede reconstruirla; no se modificó Activity ni se garantiza recuperación. HTML muestra revisión, protocolo v2 confirmado y contador; versión APK mostrada es la esperada, NO la detectada. Bloquea HTML/JS mezclados cuando se ejecuta JS 2A.3; no identifica la causa de la captura antigua 2A.1 ni obliga a recargar caché ajena. Chrome puede no emitir callbacks esperados; diagnóstico nativo queda pendiente si falla. Simulación V8 de 12/12 pruebas del puente aprobada antes de publicar; CI Node/HTTP pendiente al registrar. Fuente: https://developer.chrome.com/docs/android/post-message-twa .

Workflow Site Patch ahora descarga artefacto exacto CI #7 y comprueba integridad, huella y diff de todos los archivos android contra SHA 24da599 excepto JS/HTML/test; conserva DAL byte a byte, servidor, CSS, Dockerfile, verifica marca 2A.3, JS servido, no-store, API 404 y host producción 421. Solo publica lab-site-ci7-patch si compatibilidad comprobada; no usa CI4 ni genera nuevos APK. Workflow integral no se dispara para cambios exclusivos web por filtros existentes. Próximo: CI del parche aprobado, subir solo lab-site.zip a mobile-lab, mantener APK CI #7; repetir desconexión larga, recarga y probar fallback, anotar versión de cada app y Chrome. Rollback: ZIP 2A.2 del mismo CI #7; no cambiar certificados ni producción.

Orden revisado: tras prueba acotada del parche, preparar propuesta concreta de integración 2B de navegación real de solo lectura (público, inicialmente sin sesión; acceso interno exclusivamente mediante entorno/rol de prueba autorizado y validación server-side). La TWA no garantiza solo lectura: no basta ocultar botones. Revisar firma estable de prueba, IDs, DAL HTTPS del dominio oficial, sesiones/cookies compartidas, rutas, redirecciones, permisos, degradación segura y pruebas sin escrituras ni notificaciones reales; no asociar clave debug efímera al dominio productivo. Se requiere aprobación visual/técnica específica de esa integración, sin fusionar ni desplegar por este registro. No bloquear el piloto real hasta completar todo Offline: diseñar caché/IndexedDB/sincronización después de integración base, probar con datos sintéticos antes de activarlo. Mantener laboratorio como referencia y vía de regresión; si queda fallo de puente, evaluar separación de navegación web y capacidades nativas no disponibles, sin conceder permisos. Sin cambios en main, EasyPanel, DNS, DB ni código productivo.

## 2026-12-15 — Prueba real 2A.2: recuperación parcial; propuesta offline pendiente

El responsable reportó actualización del servicio temporal y descarga de ambas APK nuevas. Desconexión/restauración rápida recupera comunicación; desconexión prolongada muestra puerto recibido pero saludo Kotlin ausente; recarga por gesto deja estados pendientes. Primera captura marca web 2A.2 con puerto recibido y timeout de saludo; segunda marca 2A.1 con ausencia de puerto. No asumir que ambas corresponden a la misma revisión ni afirmar caché como causa confirmada. Verificar versión APK 0.3.0-lab-connected, marca web tras cada recarga y DAL del CI #7; el servidor existente envía Cache-Control no-store. Consulta externa del sitio no disponible desde asistente. No se ha comprobado versión del APK instalado ni secuencia real de callbacks. CI #7 verde, recuperación real parcial, no cerrar fase. Causa probable: lab.js exige saludo unilateral antes de iniciar ping; una pérdida de ese mensaje deja puerto sin uso. LabActivity depende de NAVIGATION_FINISHED/onMessageChannelReady y la sesión puede desaparecer; pagehide elimina puerto. Propuesta aún no aprobada: iniciar desafío desde web al recibir puerto verificado, negociación bidireccional con reintentos acotados, nonce y rechazo de orígenes/respuestas obsoletas; instrumentar estados/versiones y revisar recargas/callbacks, conservar fallback manual. No relajar DAL ni prometer recuperación si navegador destruye sesión. Archivos previstos: LabActivity, LabChannelState, LabProtocol, lab.js/index.html y tests, configuración de empaquetado si cambia versión. No se implementa este ajuste en este registro.

Responsable propone Alentó Offline: navegación y almacenamiento local con sincronización al volver red. Analizado main 2203efd: public/sw.js conserva push y deliberadamente no intercepta fetch para evitar caché agresivo del POS; docs/POS_DRAFT_AND_WHATSAPP.md documenta borrador local existente, docs/PUBLIC_CHECKOUT_MAPS.md mantiene precio/cupón/cobertura oficiales en servidor; docs/AUTH_ROLES_AND_PUBLIC_APP.md exige roles y revocación. Viable con TWA + Service Worker, Cache Storage para recursos públicos, IndexedDB para borradores y cola explícita, reconciliación e idempotencia en servidor. Propuesta futura, NO aprobada/implementada: laboratorio de caché y sincronización con datos sintéticos después de estabilizar puente, luego catálogo y carrito offline sin confirmar ventas; POS borradores, reparto y operaciones en cola por módulo solo tras diseño de permisos, conflictos, auditoría, stock/pagos, caducidad y pruebas de duplicados; no cachear indiscriminadamente páginas privadas, no reenviar POST genéricos, no confirmar pagos/facturación sin servidor. Chrome puede limitar ejecución en segundo plano y borrar almacenamiento; recuperación al abrir app y reintento visible como respaldo. Fuentes: https://developer.chrome.com/docs/android/post-message-twa ; https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation . No modificar main, EasyPanel, DNS, datos ni código en esta revisión. Registro documental del resultado de la corrección ya aprobada. Próximo: propuesta y aprobación específica del ajuste de reconexión 2A.3 y piloto offline por separado; no conectar producción aún.

## 2026-12-15 — CI #7 aprobado; paquete de reconexión 2A.2 disponible

[Android Lab CI #7](https://github.com/deswebgroup/alento-app/actions/runs/49602821547) del SHA `24da599cf400b80607fd3a374f25a43fe86ea9ab` finalizó success. Node 11/11 pruebas, ambas compilaciones Gradle, tests Kotlin/lint, verificación de firmas/permisos/versiones, DAL, imagen y prueba HTTP Docker aprobados; servidor disponible al intento 2. [Artefacto conectado](https://github.com/deswebgroup/alento-app/actions/runs/49602821547/artifacts/16911335559), 5.006.164 bytes, digest sha256:ada0164c46f5bcc9ad2e0809ed1e5997efde8100c59330133c7e8bb75678964e; ambas firmas según apksigner en logs: 5B:22:95:6C:81:34:FF:59:16:F8:DF:6B:FB:94:69:0D:BE:A9:AA:C6:F5:FB:A3:BB:40:3A:10:78:E2:87:CB:38. Diferente a CI #4: desinstalar solo APK LAB antiguos si Android rechaza actualización. No usar artefacto bloqueado 16911025762. [Android Lab Site Patch](https://github.com/deswebgroup/alento-app/actions/runs/49602821533) aprobado, sin publicar ZIP legado por incompatibilidad de revisión. No se descargaron binarios ni desplegó desde asistente.

Responsable confirma CI verde y solicita pasos. Descargar artefacto conectado, verificar SHA256SUMS, guardar CI #4 + ZIP parche 2A.1 para reversión. Cargar lab-site.zip solo a app_alento/mobile-lab, implementar manualmente, verificar marca 2A.2 y DAL exacto, instalar ambos APK 0.3.0-lab-connected del mismo artefacto. Probar inicio, repetir, pérdida de Wi-Fi/datos, restaurar sin salir de TWA y observar nueva confirmación; si falla registrar mensaje, retorno al launcher y recuperación manual. Registrar Android/Chrome, controles negativos pendientes. No se confirma recuperación automática todavía. No modificar alento-app, DNS, TLS, puerto, datos o main; producción exacta no verificada. Main 2203efd [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969), PR #22/#21/#5 intactos. Solo registro documental de corrección aprobada, no activa CI por filtros. Siguiente: resultados reales de 2A.2, luego propuesta de integración controlada con web.

## 2026-12-15 — Corrección de recuperación TWA 2A.2 aprobada

El responsable aprobó la corrección tras observar que ambas APK CI #4 recuperan manualmente desde launcher, pero al volver Internet la página 2A.1 carga sin puerto. Base móvil `9346c4f29380004085c9b1250874ced6ce16bf88`; [CI #6 aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49599309917) para aac003f; main `2203efd7cee4c1c27e3639d41fd1f7e0518b1d51` [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969). Se implementa LabChannelState compartido: NAVIGATION_FAILED/ABORTED suspende canal sin destruir sesión DAL; NAVIGATION_STARTED invalida estado anterior; NAVIGATION_FINISHED solicita nuevo canal con origen/target HTTPS fijo, hasta tres solicitudes por navegación solo ante rechazo explícito o fallo de envío, espera 500 ms entre reintentos, timeout 12 s sin solapar solicitudes aceptadas. TAB_HIDDEN no implica cierre; retorno real al launcher mediante lifecycle y destrucción invalidan callbacks y liberan sesión, como también desconexión del servicio o relación DAL negativa. Logs de eventos/estados sin datos. Chrome no expone identificador de documento en callbacks; filtros de estado y sesión no sustituyen comprobación del target ni pruebas reales. No se fuerza relanzamiento ni se desactiva DAL.

Web 2A.2: offline invalida prueba previa, online solicita confirmación nueva al puerto aún válido o espera puerto nuevo de navegación; pagehide libera puerto y pageshow persistido restablece espera. Admite reemplazo solo tras recuperación/fallo, mantiene lista exacta de orígenes, evento confiable sin Window fuente, saludo exacto y audiencia. Nuevo ping/pong v2 con nonce aleatorio de 128 bits (32 hex minúsculos) para rechazar respuestas antiguas; protocolo v1 de laboratorio se conserva en Kotlin para compatibilidad, web 2A.2 exige v2. navigator.onLine es indicio de conectividad, ping/pong local no demuestra disponibilidad del servidor ni identidad/autorización. Si Chrome no conserva sesión o no ofrece nuevo puerto, fallback de volver al launcher y abrir nuevamente. No hay API, permisos adicionales, credenciales ni operaciones productivas. Fuente: https://developer.chrome.com/docs/android/post-message-twa (solicitar canal en NAVIGATION_FINISHED y target explícito).

VersionCode 3 / 0.3.0-lab-connected para ambos paquetes (IDs LAB intactos), empaquetador exige versión nueva. Android Lab Site Patch conserva validación web pero solo empaqueta ZIP CI #4 cuando la revisión es 2A.1 y versionesCode 2; no se mezcla sitio 2A.2 con firma/SDK antiguo. CI integral sigue generando variantes bloqueada/conectada y ZIP DAL del mismo artefacto. Simulación V8 de las nueve pruebas web de puente pasó antes de publicar; compilación local aislada con kotlinc de copias del nuevo LabChannelState y LabProtocol y cinco grupos de comprobaciones mediante check()/Java pasó (reapertura, reintentos acotados, timeout/callback tardío, fallo de respuesta y desafío/protocolo). Cuatro tests JUnit de estado Kotlin y uno de protocolo v2 añadidos, pendientes de ejecución Gradle real al registrar. Las comprobaciones aisladas no ejecutan Activity, AndroidX ni Chrome. CI exacto pendiente; no afirmar build ni recuperación real hasta evidencia. Sin cambios en main, permisos, dependencias, servidor, DNS, EasyPanel ni datos. PR #22/#21/#5 intactos. Próximo: CI verde, descargar alento-lab-connected de esa ejecución; instalar pareja de APK y lab-site.zip exactos; probar ambas apps en red, offline, restauración sin volver al launcher, repetición, retorno, fallback, navegación/origen inválido. Conservar APK CI #4 y ZIP parche 2A.1 como rollback coordinado; si firmas distintas desinstalar solo APK LAB. No conectar producción hasta aprobación separada. Revertir commit en rama experimental si es necesario.
 
## 2026-12-15 — Estabilidad: repetición y recuperación manual confirmadas; CI #6 aprobado

El responsable reporta repetición del botón Repetir prueba en ambas APK sin cierres inesperados; al desactivar Internet ambas muestran No tienes conexión (capturas). Tras restaurar Internet el laboratorio 2A.1 vuelve a cargar, pero queda DAL/canal/respuesta pendientes y termina Sin puerto Android. Volver al inicio nativo y pulsar Abrir prueba TWA recupera la comunicación completa. Reapertura previa 6/6 confirmada. Se considera aprobada repetición en misma sesión, detección sin red y recuperación manual; recuperación automática del puente no aprobada. No se valida todavía navegación externa, DAL negativo, aislamiento de sesiones, versiones Android/Chrome ni auditoría TLS independiente.

Análisis de código: LabActivity.onNavigationEvent llama fail() ante NAVIGATION_FAILED/NAVIGATION_ABORTED; fail() ejecuta disconnect(), invalida attempt, elimina sesión/relaciones y desliga servicio. TAB_HIDDEN también desconecta. Si Chrome recarga el documento al volver red sin nueva sesión nativa, no hay callbacks vigentes para negociar postMessage. Causa probable coherente con reporte; falta instrumentar callbacks en dispositivo para confirmar secuencia exacta. lab.js cierra puerto en pagehide; debe reinicializarse con documento/canal nuevo (incluido pageshow si aplica). Propuesta pendiente de aprobación: separar fallo transitorio de navegación de fallo de seguridad, invalidar canal anterior, conservar sesión verificada mientras siga siendo válida, volver a solicitar canal en navegación exitosa con límites y revalidación correspondiente; si se pierde sesión, ofrecer recuperación explícita desde launcher, sin relajar DAL/origen ni relanzamientos infinitos. Diferenciar conectividad web y puente local. Pruebas de regresión de inicio, repetición, desconexión/reconexión, callbacks obsoletos, navegación externa, origen inválido y fallback. No prometer recuperación automática si el navegador elimina la sesión.

[Android Lab CI #6](https://github.com/deswebgroup/alento-app/actions/runs/49599309917) SHA `aac003f7c59f519104fc07d2f09ae7195b5c23f4` success: Node tests, setup-gradle v6, ambas compilaciones Gradle, tests/lint, firmas/permisos, DAL, Docker y publicación de artefactos; logs confirman cache mode write y Gradle User Home restaurado/guardado. Se cierra bloqueo HTTP 429 para esta ejecución, no garantiza ausencia futura. No instalar nuevos APK ni cambiar sitio/DAL: se mantiene CI #4 y parche web 2A.1. Main `2203efd7cee4c1c27e3639d41fd1f7e0518b1d51` [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969); PR #22/#21/#5 intactos. SHA desplegado productivo no verificado. Registro documental del alcance anterior aprobado; no cambia código, workflow, main, EasyPanel, DNS ni datos. No dispara CI por filtros. Próximo: aprobar propuesta de recuperación del canal en laboratorio, después validar nueva pareja APK/sitio y preparar integración de solo lectura. Reversión del registro mediante revert documental.
 
## 2026-12-15 — Reapertura 6/6 confirmada y resiliencia CI Android aprobada

El responsable reportó tres pruebas positivas por aplicación (Alentó Pizza y Alentó Pro), cerrando, abriendo e iniciando prueba nuevamente; mismo resultado inicial de comunicación. Se valida repetición de apertura/conexión (6/6), no se presume validado el botón Repetir prueba dentro de la misma sesión, pérdida/restauración de Internet, navegación externa, origen inválido, versiones Android/Chrome ni aislamiento de sesiones. CI #5 [49597079043](https://github.com/deswebgroup/alento-app/actions/runs/49597079043) falló por HTTP 429 Maven Central durante resolución Gradle; CI del parche 2A.1 [49597078967](https://github.com/deswebgroup/alento-app/actions/runs/49597078967) aprobado 7/7, APK CI #4 siguen vigentes con el sitio desplegado. Responsable aprobó optimizar CI. Se actualiza setup-gradle v4 → v6 (Node 24, cache-provider basic MIT, escritura habilitada únicamente en workflow de rama experimental), Gradle 8.13 y dependencias intactas; según https://github.com/gradle/actions/blob/main/docs/setup-gradle.md. Script android/ci/gradle-retry.sh conserva tareas y códigos de salida, hasta 3 intentos solamente ante HTTP 429 detectado, esperas 20/40 s, no reintenta errores de compilación/test/lint reconocidos. Validación local bash -n y 5 casos con Gradle/sleep simulados: éxito, 429 transitorio, 429 persistente, compilación fallida, error mixto; 5/5 aprobados; no equivale a build Android. Filtros excluyen solo JS/HTML y test del puente que ya valida Android Lab Site Patch con certificados CI #4; cambios nativos, servidor, Docker y workflow integral siguen activando CI completo. No cambiar permisos, firmas, código funcional, infraestructura, main ni datos; mantener todos los gates de CI. CI del nuevo SHA pendiente al registrar. Main 2203efd [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969); PR #22/#21/#5 intactos. Reversión: revertir commit de workflow/script/documentación. Próximo: verificar CI integral y escritura caché, probar pérdida/restauración de red y repetir en misma sesión, registrar Android/Chrome y pendientes de seguridad; proponer integración controlada de solo lectura con Alentó Web. No instalar APK nuevos ni desplegar sitio de otra ejecución con DAL actual.

## 2026-12-15 — Intercambio inicial TWA ↔ Kotlin confirmado en ambas APK reales

El responsable confirma descarga, carga e implementación de lab-site.zip parcheado únicamente en app_alento/mobile-lab y prueba de ambas APK. Dos capturas de revisión web 2A.1 muestran Alentó Pizza · Clientes y Alentó Pro · Colaboradores, origen HTTPS Correcto, DAL Origen recibido, canal Puerto recibido, respuesta Kotlin Confirmada y botón Repetir prueba habilitado. Evidencia del intercambio inicial hello/ping/pong en dispositivo y actualización web sin reinstalar APK según flujo reportado. No prueba identidad, autorización, aislamiento de sesiones, cadena TLS independiente, repetición, regreso/reapertura, reconexión, navegación externa, origen inválido ni pérdida de red. No se publican las capturas. APK CI #4 (d61f078) [aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49448990094); parche web b1f898b [CI 7/7 aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49597078967), artefacto 16907771661. La recompilación integral paralela [CI 49597079043](https://github.com/deswebgroup/alento-app/actions/runs/49597079043) terminó FAILURE en resolución de dependencias Gradle: Maven Central HTTP 429 Too Many Requests (dagger, jose4j, slf4j y otras); pruebas web pasaron, compilación y artefactos nuevos no completados. No asumir CI integral verde para b1f898b; revalidar en siguiente compilación o reintento autorizado, sin desactivar controles ni instalar APK nuevos con DAL CI4. Main 2203efd [Quality CI aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49583100969), PR #22/#21/#5 intactos. Próximo: completar repetición, cierre/reapertura y pérdida/restauración de red en ambas apps LAB, registrar Android/Chrome, verificar navegador sin puente y pendientes de seguridad. Luego proponer fase de integración controlada con sistema actual, revisar autenticación y sesiones compartidas, DAL de producción, firma estable de pruebas, compatibilidad web y aislamiento de roles; primero lectura sin pedidos/pagos/notificaciones reales. No fusionar ni conectar a producción sin aprobación. Conservar laboratorio y ZIP de rollback hasta cierre. Registro exclusivamente documental de la implementación ya aprobada; sin cambio de código, main, servicios, DNS o datos; CI no se dispara por filtros de rutas.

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

## 2026-12-14 — Android Lab CI #1 y continuidad (corrección aprobada)

[CI #1](https://github.com/deswebgroup/alento-app/actions/runs/49443828373), SHA c31d84a, falló en setup-android@v3 por paquete SDK retirado tools; Java aprobado, compilación/lint/tests/APK no ejecutados. Se actualiza únicamente workflow Android: checkout v6, setup-java v5, setup-android v4.0.4, solución documentada upstream. Mantiene SDK 36, tareas y gates, sin tocar Quality CI ni aplicación. El resultado del nuevo SHA está pendiente al registrar. No existe evidencia verificable de las 16 pruebas locales anteriormente mencionadas; no contabilizarlas. [MOBILE_CHECKLIST](MOBILE_CHECKLIST.md) es el punto canónico de reanudación; consultar CI y artefactos reales. Responsable aprobó referencia documental en main, sin fusionar código móvil. Próximo: verificar CI, ambos APK e instalación aislada; origen de laboratorio no provisionado. Sin migraciones ni despliegue; reversión mediante revert del ajuste en esta rama. PR previos intactos.

## 2026-12-14 — Inicio aislado de Alentó Mobile (aprobado)

El responsable aprobó iniciar TWA + Kotlin sin detener el desarrollo web. Base `b4a6d66d6c8749e29913ddf124d7bf4504212211`, [Quality CI de base aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49408615455). Rama experimental `feat/alento-mobile-foundation`, sin fusionar; proyectos Android customer/staff/core, protocolo ping/pong sin datos y APK debug con conexión deshabilitada, workflow Android Lab CI separado. Origen de laboratorio propuesto, no provisionado; DAL y prueba en dispositivo pendientes. No se altera src/, public/, Prisma, permisos, n8n, Quality CI ni EasyPanel. No hay Firebase, Wallet, GPS ni AAB productivo. Ver [MOBILE_ARCHITECTURE](MOBILE_ARCHITECTURE.md), [MOBILE_SECURITY](MOBILE_SECURITY.md) y [ANDROID_RELEASE](ANDROID_RELEASE.md). Pruebas Android y CI del nuevo SHA pendientes al escribir; registrar resultados verificables. Para revertir, abandonar la rama; main continúa su desarrollo habitual. PR #22/#21/#5 intactos. No fusionar sin autorización específica.

## 2026-12-14 — Personalización integrada en Configuración (aprobada)

Base `3aa4f9e7d09f749b2a15e90c7befdef8b68e5375`, [Quality CI #502](https://github.com/deswebgroup/alento-app/actions/runs/49402714500) aprobado. Responsable aprobó sexta sección del mismo módulo, dos tarjetas grandes por fila y modales centrados. `src/app/configuracion/page.tsx`: PERSONALIZATION usa selector existente, conserva encabezado y navegación y actualiza `section=personalizacion` sin navegación de página. Montaje diferido y componente oculto pero montado al cambiar sección para preservar borradores. `src/components/PersonalizationPanel.tsx` extrae editor previo sin duplicar handlers ni modales; dos columnas desde md, una en móvil, miniaturas más grandes, datos reales. `/personalizacion` redirige a `/configuracion?section=personalizacion`; ambas rutas ADMIN, middleware intacto. Guardado operativo global oculto en Personalización para evitar mezclar ajustes; panel ofrece Guardar Home y menú y publicidad mantiene guardado de su modal. Se mantienen estados, avisos de borrador, Escape y bloqueo de cierre durante guardado. No cambia lógica ni marcado de cinco secciones operativas, API, originales, schema, datos, AppShell ni n8n. Prueba HTTP CI ampliada para redirect y rol. Verificados handlers y marcado operativo idénticos. Validar CI exacto, navegación, borradores, guardados separados, cuatro modales y responsive. Suite local no disponible (DNS de GitHub); no asumir prueba visual. Sin migración ni variables. Reversión por revert del commit, no tocar datos. Despliegue manual solo alento-app, pendiente CI/validación. PR #22/#21/#5 intactos.

## 2026-12-14 — Personalización: tarjetas y modales centrados (aprobada)

Base `80fc2f14c9dd044017fea1ffb5fc27cd6a6d993b`, [Quality CI #501](https://github.com/deswebgroup/alento-app/actions/runs/49399162650) aprobado. El responsable rechazó la vista anterior por tipografía y espacios muertos y aprobó mockup de cuatro tarjetas compactas con modal específico centrado, escritorio/móvil. Se sustituye el listado largo por cuatro tarjetas clicables (Home móvil, Home PC, portada menú, pantalla del local), miniaturas reales contenidas, estado y metadatos con escala alento-ui. En `src/app/personalizacion/page.tsx` los tres primeros abren un mismo editor contextual en `<dialog>` nativo con foco/modalidad, Escape y cierre explícito; restablecimiento confirmado dentro del modal, sin overlay detrás del diálogo. El cuarto abre `KitchenDisplaySettings` en modal independiente, mantiene componente montado y borrador al cerrar; resumen reutiliza imágenes y estado existentes sin fetch adicional de configuración. Se conserva el guardado compartido Home/Menú (etiqueta explícita, advertencia de alcance) y el guardado independiente de publicidad. Cerrar no guarda ni descarta; el estado pendiente se muestra en cada tarjeta; se bloquea cierre durante carga/guardado y se mantiene aviso al salir de Configuración. Controles y handlers de archivo, reset y persistencia existentes; no cambios de API, originales, permisos, AppShell, pedidos ni base de datos. `globals.css` agrega estilo acotado de diálogo. Reversión mediante revert visual, sin datos/migraciones/variables. Revisar diff y Quality CI exacto; suite local no disponible por acceso de red; validación real pendiente (abrir/cerrar los cuatro modales, teclado/Escape/foco, móvil, imágenes completas, reset y borradores, carga/error/guardado independiente, televisor). Despliegue manual solo alento-app si CI aprobado. PR #22/#21/#5 intactos.

## 2026-12-14 — Personalización: reorganización visual (aprobada)

Base `2925fa966c70c8790084f499ec6f76a8cdf3385f`, [Quality CI #500](https://github.com/deswebgroup/alento-app/actions/runs/49369599915) aprobado. Responsable aportó captura de Personalización con vistas previas desproporcionadas y aprobó mockup comparativo. En `src/app/personalizacion/page.tsx` se compacta hero, cuatro resúmenes enlazados a secciones, Home móvil/PC con altura de preview equilibrada, portada menú con imagen contenida y metadatos/acciones al lado, apilados en móvil. Guardar Home y menú mantiene endpoint existente. `src/components/KitchenDisplaySettings.tsx`: barra de rotación/capacidad/activas, galería responsive con orden, miniatura completa, metadatos, estado y acciones alineadas, advertencia de resolución baja y pie de guardado independiente; resumen comparte únicamente estado visual, no duplicación de fetch; volver a Configuración también advierte borrador de publicidad. `src/app/globals.css`: estilos `.alento-ui-personalization-*` acotados, escala existente, foco visible y objetivos táctiles. No se modifica AppShell/nav global (diferencia deliberada respecto al mockup), ni endpoints, almacenamiento, imágenes originales, permisos, pedidos o schema. Se corrige texto del aviso para distinguir Home/Menú procesados y publicidad original. No se introducen acciones de edición ficticias; se conservan subir, activar, mover, retirar, descartar, guardar y ver. Reversión: revert de commit visual, sin tocar datos. No se pudo clonar/ejecutar suite local por DNS sin GitHub; revisión de diff y CI exacto requeridos. Validar en escritorio/móvil: imágenes completas y controles alineados, estado vacío, carga/error, borradores independientes, reset y guardado, monitor y originales sin cambios. Despliegue manual solo alento-app; sin nueva migración ni variables; si migración de originales anterior sigue pendiente, verificar backup y arranque. No se confirma SHA exacto desplegado; captura aportada evidencia UI de originales. PR #22/#21/#5 intactos.

## 2026-12-14 — Encabezado compacto de Cocina (aprobado)

Base `605e55f7dcd7c12841f4dcd253772b426c34b8ba`, [Quality CI #499](https://github.com/deswebgroup/alento-app/actions/runs/49366910810) completado con éxito, incluida migración aditiva de originales y regresión HTTP. El responsable solicitó unificar botones desiguales antes de desplegar y aprobó mockup de iconos en escritorio/móvil. Cambios exclusivamente visuales en `src/app/cocina/page.tsx`, `src/components/KitchenOrderAlerts.tsx`, `src/app/globals.css`: clase compartida `.alento-ui-kitchen-action`, cuadrados 44×44 móvil y 56×56 escritorio, iconos 20/22, espaciado 6/8, bordes homogéneos, foco visible; pantalla cliente solo icono con title/aria-label, campana/volumen y punto de estado conservados, anticipación con icono ajustes, preparaciones `/masa` en rojo, contador Cocina alineado con texto existente. Contenedor flexible permite salto si el ancho no alcanza. No cambia destinos, funciones, audio, Push, permisos, pedidos, API, datos ni almacenamiento. Sin migración adicional ni variables. Verificar diff y Quality CI exacto; no se ejecutó suite local en este entorno y no hay captura real de la nueva interfaz. Al desplegar manualmente solo alento-app se incluye la migración aditiva de originales si aún no está aplicada; verificar backup reciente, logs, controles, responsive, carga de originales/TV. Reversión visual mediante revert de este commit conserva funcionalidad anterior y originales. PR #22/#21/#5 intactos. Despliegue y validación de este cambio pendientes.

## 2026-12-14 — Publicidad con archivos originales (aprobada)

Base `2d4a946c532f7c5f55e6e8a310742a440fe7bb87`, [Quality CI #498](https://github.com/deswebgroup/alento-app/actions/runs/49362964078) aprobado; el responsable confirmó guardado y funcionamiento real y reportó pixelación. Aprobó preservar PNG/JPG/WebP, resolución original (Full HD/4K), sin canvas, recorte ni recodificación, seis imágenes hasta 20 MiB cada una. VPS de 200 GB según responsable; espacio libre y RAM no verificados. Tabla aditiva `KitchenDisplayImage`, migración `20261214000000_kitchen_display_original_images`, almacenamiento binario PostgreSQL con ID SHA-256, metadatos y deduplicación, siguiendo patrón de ProductImage/NotificationImage sin mezclar sus archivos. POST binario individual en la ruta exacta ya excluida del matcher `/api/cocina/pantalla/configuracion`, ADMIN, rechazo Next-Action, límite de bytes por streaming, validación Sharp sin transformación: imágenes estáticas de hasta 16 777 216 píxeles y dimensión máxima 8192; GET binario por `?image=sha256` ADMIN o KITCHEN solo si activa, revalidación privada ETag, nosniff. GET/PUT JSON de configuración mantiene contrato y admite antiguos WebP y referencias locales con metadatos verificados en DB. Clave `kitchen.customer_display.v2` con fallback a clave histórica `kitchen.customer_display` intacta para rollback; guardar configuración y auditoría atómicamente, auditoría sin bytes. Cargar original no publica hasta Guardar. Biblioteca conserva archivos no referenciados (incluidos borradores) sin borrado automático; cuota total de 2 GiB menos un byte, deduplicación y altas serializadas con lock acotado a biblioteca. Si se alcanza cuota, revisión de retención separada; no borrar datos sin permiso. UI indica original/resolución/formato/peso y WebP histórico, recomienda 16:9, admite márgenes sin deformación para otros formatos. Precarga/decodificación del siguiente archivo; se mantiene actual hasta disponer del siguiente; sin canvas ni optimizador. No altera ciclo de pedidos, Home/Menú, n8n, infraestructura o variables. Pruebas unitarias y ampliación del smoke HTTP real en DB efímera CI: compatibilidad histórica, permisos, SHA-256 y bytes de PNG 4K/JPG/WebP, deduplicación, rechazo de formato falso/referencia inexistente, ETag, auditoría y protección de Home. No se pudo ejecutar suite local por DNS sin GitHub; exigir CI exacto antes de despliegue. EasyPanel: verificar respaldo remoto reciente y espacio/recursos, desplegar manualmente solo alento-app; arranque aplica migración aditiva; verificar logs, subir los originales nuevamente y probar monitor/rotación/interrupción por pedidos. Rollback de código a `2d4a946` conserva tabla y configuración v2; revisión antigua muestra la configuración histórica, sin perder archivos; no eliminar tabla ni restaurar DB. Si se edita configuración antigua durante rollback, reconciliar antes de volver a v2. PR #22/#21/#5 intactos. Validación visual y de producción de esta mejora pendientes.

## 2026-12-14 — Corrección de guardado de publicidad Full HD (aprobada)

Base `8a08f8355f48bf9479819c1617ace644e124da34`, [Quality CI #497](https://github.com/deswebgroup/alento-app/actions/runs/49357984566) aprobado. Evidencia del responsable: PUT de 329043 bytes devuelve HTTP 500 HTML; runtime Next registra `Response body object should not be disturbed or locked` en fromNodeNextRequest antes del handler. Hipótesis consistente con https://github.com/vercel/next.js/issues/83453 y #85416; no se atribuye al límite de imagen. Aprobación explícita tras comparar Home/Menú: excepción exacta del matcher únicamente para `/api/cocina/pantalla/configuracion`, conservando requireStaffSession ADMIN/KITCHEN GET y ADMIN PUT, sesión revocable, rechazo Next-Action en GET/PUT, no-store/noindex e ID de solicitud propio; la renovación de cookie sigue en las demás rutas de staff. No modificar otras rutas, Home, Menú, pedidos, audio, n8n ni configuración de infraestructura. `KitchenDisplaySettings.tsx` conserva borrador si falla, interpreta errores HTTP/HTML sin SyntaxError, compresión inicial 0.95 con fallback. `kitchenDisplay.ts` y handler validan máximo 1 MiB WebP decodificado por imagen (seis, 1920×1080, 16:9), límite total acotado incluso sin Content-Length; sharp valida formato/dimensiones y decodificación; transacción/auditoría y clave AppSetting intactas. No migración ni variables nuevas. Pruebas unitarias actualizadas y nueva regresión HTTP real después del build en Quality CI con DB efímera exclusivamente: permisos/revocación, Next-Action, carga repetida >1 MiB, lectura, rechazo de imagen inválida, auditoría y aislamiento de Home. No fue posible ejecutar suite local: DNS del entorno no resuelve GitHub. CI exacto y validación de guardado real pendientes. EasyPanel: verificar backup reciente, desplegar manualmente solo alento-app si CI verde, guardar imágenes reales y revisar TV/rotación y logs; no reiniciar otros servicios. Reversión: revertir código; si existen imágenes por encima del límite anterior, preservar AppSetting y reducirlas solo con autorización antes de volver a una versión que no las lea. PR #22/#21/#5 intactos.

## 2026-12-14 — Corrección de compilación de pantalla cliente

Quality CI [#496](https://github.com/deswebgroup/alento-app/actions/runs/49357265271) del SHA `03f54fcf32daa1f6001c06423882fe770ced8230` falló exclusivamente en TypeScript (TS7034 y TS7005, `KitchenDisplaySettings.tsx` líneas 44 y 55); instalación, Prisma, migraciones efímeras, consistencia del esquema y lint aprobados; tests y build omitidos por el fallo. #495 pertenece al commit anterior `7e560a6` y no acredita la revisión vigente. El responsable informó que no desplegó. Se importa el tipo compartido `DisplaySlide` y se declara `const slides: DisplaySlide[] = []` en la carga de imágenes; corrección dentro de la implementación aprobada, sin cambios de UI, contratos, datos, permisos, estados, dependencias o infraestructura. No se desactiva ningún control. Reversión por commit; no requiere migración ni variables. Pruebas locales completas no disponibles por restricción de red; verificar nuevo Quality CI del SHA exacto, incluidos tests y build. No desplegar con CI pendiente/fallido; validación en EasyPanel y TV pendiente. PR #22, #21 y #5 intactos.

## 2026-12-14 — Pantalla cliente de Cocina (aprobada)

Propuesta visual de dos modos aprobada por el responsable: monitor 16:9 con Preparación, Horneando y Listo, y publicidad en espera. Base main `dcefac3d610689a1da6a45cdc8c55c3fe10835d8`, Quality CI #494 aprobado (https://github.com/deswebgroup/alento-app/actions/runs/49177030101). Nueva ruta `/cocina/pantalla` ADMIN/KITCHEN, pestaña independiente sin barra lateral. GET `/api/cocina/pantalla` protegido, no-store, exclusivamente lectura de Order, proyección código/modalidad/etapa; Local y Recoger, sin domicilio, sin nombres ni finanzas. CONFIRMED histórico dentro de ventana aparece como Preparación; PREPARED Horneando; READY Listo hasta cierre/cancelación; ventana configurable compartida y bebidas no preparables. Actualización automática cada 5 s sin acciones de pedido; error explícito no equivale a lista vacía. Modo espera solo tras respuesta exitosa vacía; rotación 16:9 a pantalla completa, fallback de marca sin imágenes, configuración ADMIN en Personalización con hasta seis WebP 1920×1080, límite 400 000 caracteres por imagen, intervalo 5–30 s, orden y activación. AppSetting independiente `kitchen.customer_display` con auditoría sin blobs y validación de formato, dimensiones y decodificación. No cambia Home/Menú, operaciones, pagos, Push/voz, n8n ni schema Prisma. Archivos y contrato en KITCHEN.md; pruebas Vitest de proyección, permisos y errores incluidas. No fue posible ejecutar instalación/build local por falta de acceso de red del entorno; exigir Quality CI exacto del cambio antes de desplegar manualmente alento-app. Validar permisos, transición de pedidos reales sin generar pedidos de prueba productivos, salida de finalizados, aislamiento de domicilios, rotación/recuperación de red y TV/móvil. Sin migraciones ni variables nuevas; rollback mediante revert del commit, conservar AppSetting; no borrar datos. Despliegue y validación productiva pendientes. Los avisos de pago permanecen en investigación separada. PR #22, #21 y #5 quedan intactos.

## 2026-12-13 — Cierre de CI de personalización de Cocina y apertura de investigación de pagos

Último SHA funcional verificado [db56ed8](https://github.com/deswebgroup/alento-app/commit/db56ed8990a8cee66f59f4237a1c4f01b7bd99e2); [Quality CI #493](https://github.com/deswebgroup/alento-app/actions/runs/49175819690) completado con éxito: instalación, Prisma, migraciones en DB efímera, consistencia de esquema, lint, TypeScript, tests y build. #492 también aprobado. El responsable indica listo y solicita documentar/continuar con pagos; no hay evidencia independiente del SHA EasyPanel ni validación acústica completa de todos los ajustes. Los estados CI pendientes de registros anteriores son históricos. No se cambia código funcional ni EasyPanel en este corte. Se incorpora docs/PAYMENT_ALERTS_PROPOSAL.md como propuesta no implementada: primero muestras sanitizadas y prueba n8n aislada; luego aprobación del contrato, mockups, API y persistencia separadas. No activar ni configurar n8n, credenciales, DB o pagos en este corte. PR #22 permanece abierto. La consolidación documental tendrá su propio SHA/CI; comprobar en GitHub.

## 2026-12-13 — Personalización de voz de Cocina (aprobada)

Base main 12f5a0b002d26f9ae28524bfaa55ac00d422300f, Quality CI [#492 aprobado](https://github.com/deswebgroup/alento-app/actions/runs/49173241503). El responsable reportó buen funcionamiento del audio anterior y aprobó el mockup de voz configurable, trabajador de mesa fría, selección de voz y timbre reforzado. Se conserva el motor actual, ingreso al tablero, cola serial, deduplicación, Push, sonido tradicional y preferencias previas. Se agrega modo custom con número, cantidades, tamaño, borde, sabores, ingredientes, acompañantes y notas independientes; nombre opcional en los modos de voz. La vista previa y prueba ficticia usan el mismo generador que los pedidos reales. Nombre de pila del trabajador elegido manualmente, únicamente para dirigir anuncios de este dispositivo; no es asignación de pedido, estación persistida, turno ni nómina. GET /api/cocina/staff, protegido en middleware y requireStaffSession ADMIN/KITCHEN, devuelve ID y nombre exclusivamente de usuarios activos con rol KITCHEN; no reutiliza endpoints administrativos ni expone correo, teléfonos o salarios. Consulta al cargar/abrir configuración y cada minuto; ante error no pronuncia nombre y si el seleccionado deja de estar disponible se limpia asignación. Solo ID y preferencias se guardan localmente, no directorio. Revisar asignación al cambio de jornada.

Se elige voz local española por voiceURI, con preferencia automática es-CO y fallback local; sin voces de red. Velocidad 0,7–1,5, tono 0,6–1,4, volumen 0–100%. Timbre opcional normal/reforzado/solo voz: ganancia pico nominal normal 0,24 y reforzado 0,48 antes de aplicar volumen. No equivale a duplicar sonoridad ni amplifica la voz por encima del límite del navegador. No garantiza nivel acústico ni ausencia de distorsión en parlantes reales; ajustar gradualmente. Se conserva timbre de respaldo incluso si se elige solo voz. No altera precios, pedidos, preparación, inventario, pagos, n8n, turnos, roles existentes, Prisma, infraestructura ni datos productivos. Sin migración ni variables nuevas. Archivos funcionales: KitchenOrderAlerts, kitchenSpeech, kitchenAudio, cocina/page, middleware y nueva ruta de personal. Pruebas: kitchenSpeech.test.ts y cocina/staff/route.test.ts.

Pruebas previas: 29 aserciones aisladas de cuerpos reales de helpers/presentadores con anotaciones TS retiradas; 13 comprobaciones de endpoint simulado e integración estática, total 42 aprobadas. Se añadieron siete casos Vitest, no ejecutados aún en suite completa. git ls-remote falló por DNS; no se ejecutó build, lint, typecheck ni navegador local. CI del nuevo commit pendiente al registrar. Validar CI exacto, rol ADMIN/KITCHEN y rechazo de demás roles, persistencia y recuperación de preferencias, cambio/desactivación de trabajador, selección y pérdida de voz local, velocidad/tono, volumen gradual, timbre y fallback, prueba sin pedido, llegada múltiple, refresco/Push, recarga, móvil y escritorio. Validar en equipo real sin crear pedido real sin permiso. Usuario realiza despliegue manual solo alento-app tras CI verde. Reversión: revertir commit completo; las claves nuevas locales serán ignoradas por versión anterior (modo custom vuelve a tradicional en versión anterior), sin restaurar DB. No se ha intervenido EasyPanel; SHA productivo exacto pendiente. Pagos por voz fuera de alcance.

## 2026-12-13 — Voz para nuevos pedidos de Cocina (aprobado)

Base main 38fc1aab7ae314f0143f134b607083de51fd89f3, Quality CI #491 aprobado. Responsable aprobó mockup de campana con tres modos, volumen y prueba de anuncio; solicita probar voz antes de futura integración de pagos. Se amplía KitchenOrderAlerts.tsx; /cocina entrega únicamente los pedidos visibles/preparables con código comercial y snapshots. kitchenSpeech.ts reutiliza los presentadores de pedidos y comparte el filtro de grupos no preparables con Cocina; anuncia cantidades pendientes, tamaño, borde cuando exista y acompañantes de combos multiplicados por cantidad. Modo resumido omite sabores/ingredientes y advierte notas; detallado incluye sabores, mitades, extras y notas, sin campos financieros ni cliente. No se inventan bordes de combos. kitchenAudio.ts serializa avisos por dispositivo, conserva patrón tradicional y agrega timbre breve antes de voz. SpeechSynthesis con voz local en español (preferencia es-CO), sin servicio TTS externo; ante ausencia/error intenta alerta tradicional. Se evita solapamiento, hay timeout y cancelación al desactivar, la cola omite pedidos que ya no están visibles y usa el snapshot vigente al comenzar. Volumen y modo locales, default tradicional para no alterar preferencias existentes. Campana abre diálogo de configuración con Activar/Desactivar alertas y Probar anuncio ficticio sin crear venta. Push existente conserva suscripción y notificación; su mensaje solo solicita refresco, el audio se dispara al detectar entrada en tablero. Primera carga exitosa establece baseline, refrescos no repiten IDs, reingreso legítimo puede anunciar otra vez; se ignoran respuestas exitosas de refresco más antiguas. Respeta ventana programada y categorías existentes. No cambia APIs, estados, preparación, precios, pagos, n8n, schema ni infraestructura. Pago por voz queda pendiente de investigación separada.

Pruebas: 20 comprobaciones aisladas sobre cuerpos reales de presentadores/helper sin anotaciones TypeScript, 5 sobre cola con AbortController simulado, aprobadas. Ocho casos Vitest nuevos, no ejecutados localmente; git ls-remote falló por DNS (Could not resolve host: github.com). CI nuevo pendiente al registrar; no se afirma build ni audio real. Validar en computador de Cocina: campana y modos/volumen persistentes, voz local española, anuncio de prueba, timbre original, fallback sin voz, dos pedidos casi simultáneos, deduplicación Push+poll, recarga con pedidos antiguos, entrada programada, cancelación de cola, combos/unidades y notas, Cocina móvil/escritorio y permisos. La voz depende de navegador abierto, interacción para desbloquear audio, parlantes y voz instalada; no garantiza lectura con navegador cerrado/suspendido. No emitir venta real para pruebas sin permiso específico. Verificar CI exacto y desplegar manualmente solo alento-app en EasyPanel; sin nuevas variables ni migración. Revertir commit para rollback, sin restaurar DB. Validación real y SHA productivo pendientes.


## Corte anterior — 2026-12-13, 16:50 (America/Bogota)

Repositorio oficial: https://github.com/deswebgroup/alento-app, rama main. Último SHA funcional verificado: [d2c5008](https://github.com/deswebgroup/alento-app/commit/d2c500814515d12f173e094dd0bd1d5b9c5b621a), [Quality CI #490](https://github.com/deswebgroup/alento-app/actions/runs/49167303509) aprobado. Instalación, Prisma, migraciones en DB efímera, consistencia de esquema, ESLint, TypeScript, tests y build exitosos. Incidente #483 corregido por #484; #484–#490 verdes. La consolidación documental posterior no modifica código funcional: comprobar SHA y CI propios en GitHub. Los registros históricos de CI pendiente quedan actualizados por la tabla de HANDOFF.md.

**Producción:** EasyPanel app_alento/alento-app, despliegue manual. Capturas del responsable muestran compra guiada, POS de orden fijo, carrito compartido y edición de Arma tu pizza, pero no identifican el SHA instalado. No se confirma despliegue de d2c5008 ni validación integral posterior de la densidad compacta. EasyPanel no modificado en esta actualización. PR #22 de automatizaciones WhatsApp n8n permanece abierto; no cerrar ni fusionar sin autorización.

**Estado del código vigente:**
- /menu: compra guiada oscura, pasos adaptados al catálogo, mitades separadas cuando corresponde, omisión de opciones fijas, imágenes cuadradas, desplegables rojos y resumen; productos simples de alta directa.
- /interno: StructuredPosPageV2, tema claro, pantalla fija en orden tamaño → borde cuando aplica → forma/ingredientes/sabores y grupos → notas admitidas. Sin flechas ni gráfico explicativo de pizza; dos mitades rojo/azul simultáneas cuando cabe, filtros y contadores, pie fijo con precio y confirmación por builders. Toda opción de grupo con foto se muestra cuadrada, incluso si es única.
- /cart e /interno: PublicCartLine compartido, PosCartLine adaptador claro y presentPublicCartConfiguration como presentador común. Conteos por selección, no por cobro; no inferir cantidades de especialidades. POS compacto: miniatura 48 px, contador 26 px, margen 8 px, Editar independiente a la derecha, control 32 px de alto con puntero fino y 48 px táctil por defecto. Edición PIZZA_CUSTOM habilitada; cantidades/decremento vigentes. Cliente oscuro conserva densidad.
- Pedidos: edición de Arma tu pizza, comprobantes HTML térmico/PNG estructurados de combos de ingredientes. El rediseño de /interno no cambia el layout del editor de Pedidos. Conservar snapshots históricos y presentación Cocina.
- Reutilizar PublicPurchaseControls, PublicPurchaseHeader, ComboIngredientPicker, CustomPizzaConfigurator, PublicCartLine y orderPresentation.ts. Builders, estimadores y normalizador server-side son autoridad comercial. Ajustes visuales no cambian cobro, inventario ni persistencia.

**Siguiente acción:** verificar SHA en EasyPanel, backup recuperable y migraciones ya aplicadas, incluida 20261212000000_combo_ingredients si se parte de una versión anterior. Arranque vigente: prisma migrate deploy && next start -p 3000. Si falta desplegar, verificar CI del SHA exacto y desplegar manualmente solo alento-app. Sin migración nueva en esta consolidación. Validar sin crear venta real: cliente móvil/escritorio, POS todos los tipos, tamaño/borde, mitades/límites, fotos únicas, edición/cantidades/precio, recuperación de borrador, panel angosto y táctil; reimpresión existente HTML/PNG, regresión Pedidos/Cocina. Registrar SHA y evidencia. Revertir commit visual si falla, no restaurar DB por rutina. Pendientes previos de backups/restore, integraciones, inventario y Club no se cierran por este corte.

### CI verificado — resultados posteriores a registros de implementación

| Quality CI | Commit | Cambio | Resultado |
| --- | --- | --- | --- |
| [#476](https://github.com/deswebgroup/alento-app/actions/runs/49041762633) | 6624241 | Precios y opciones de combos | Aprobado |
| [#477](https://github.com/deswebgroup/alento-app/actions/runs/49042434780) | 9b22705 | Paso por mitad | Aprobado |
| [#478](https://github.com/deswebgroup/alento-app/actions/runs/49044094664) | 799004a | Mitades POS/web/Cocina | Aprobado |
| [#479](https://github.com/deswebgroup/alento-app/actions/runs/49048303248) | 765080c | Arma tu pizza pública | Aprobado |
| [#480](https://github.com/deswebgroup/alento-app/actions/runs/49049181701) | c42cfe5 | Edición Pedidos | Aprobado |
| [#481](https://github.com/deswebgroup/alento-app/actions/runs/49056536486) | 68f3e3a | Comprobantes | Aprobado |
| [#482](https://github.com/deswebgroup/alento-app/actions/runs/49154954856) | 36b2f9a | Compra guiada | Aprobado |
| [#483](https://github.com/deswebgroup/alento-app/actions/runs/49156372653) | 5019609 | Fallo ESLint, resuelto por #484 | Fallido (corregido en #484) |
| [#484](https://github.com/deswebgroup/alento-app/actions/runs/49157199729) | ea4b381 | Corrección children | Aprobado |
| [#485](https://github.com/deswebgroup/alento-app/actions/runs/49158763847) | 3d46e79 | Carrito público | Aprobado |
| [#486](https://github.com/deswebgroup/alento-app/actions/runs/49159407730) | c79f5c0 | Contadores | Aprobado |
| [#487](https://github.com/deswebgroup/alento-app/actions/runs/49161859221) | 9cb4567 | Configuración POS | Aprobado |
| [#488](https://github.com/deswebgroup/alento-app/actions/runs/49163385081) | b46e937 | Orden fijo POS | Aprobado |
| [#489](https://github.com/deswebgroup/alento-app/actions/runs/49165622917) | bbb5cb2 | Carrito compartido y fotos | Aprobado |
| [#490](https://github.com/deswebgroup/alento-app/actions/runs/49167303509) | d2c5008 | Densidad compacta | Aprobado |

La suite completa se ejecutó en Actions, no en el entorno local con limitación DNS. No equivale a validación productiva. Los registros anteriores se conservan como historial.

### Ruta de lectura para continuar

AGENTS.md → CURRENT_STATE.md → HANDOFF.md (corte y registros históricos) → FEATURE_INVENTORY.md → ARCHITECTURE.md → documento canónico del módulo (MENU.md, POS.md, UI_VISUAL_SYSTEM.md, POS_CONFIGURATOR_VISUAL.md, ORDERS.md). Consultar DEPLOYMENT.md y BACKUPS_AND_RECOVERY.md antes de desplegar; ROADMAP.md para trabajo futuro. Revalidar main y CI antes de editar. Propuesta visual y aprobación previa para cambios nuevos. Consolidación documental solicitada por el responsable de cambios ya aprobados; sin código funcional.

Producción desde 2026-11-29: nueva VPS, repositorio oficial vigente `deswebgroup/alento-app` y rama `main`. EasyPanel `app_alento`, PostgreSQL 18 y app en red privada; notifier retirado según corte del 2026-12-08. Chatwoot y Make permanecen externos. Ver `docs/MASTER_MIGRATION_GUIDE.md` (registro de ejecución), `docs/INSTALLATION_AND_RECOVERY.md` y `docs/BACKUPS_AND_RECOVERY.md`. WhatsApp y Push reales confirmados por el responsable; backups horario y diario manuales exitosos. Pendientes: verificar ejecuciones automáticas, restore aislado, Make, y ausencia de escrituras/polling del origen.

Última actualización: **2026-11-29**

Este documento permite que una nueva persona, desarrollador o IA retome Alentó App sin depender del historial de conversaciones.

## Lectura obligatoria

Leer en este orden:

1. `AGENTS.md`
2. `README.md`
3. `docs/MASTER_MIGRATION_GUIDE.md` cuando el objetivo sea trasladar la infraestructura a otra VPS; define alcance, dependencias y orden obligatorio.
4. `docs/INSTALLATION_AND_RECOVERY.md` — inventario de infraestructura, variables, instalación y recuperación en otra VPS.
5. `docs/HARDENING_CHECKLIST.md`
6. `docs/CURRENT_STATE.md`
7. `docs/FEATURE_INVENTORY.md`
8. `docs/PRODUCTION_READINESS.md` como baseline histórico
9. `docs/ALENTO_EXCLUSIVE_MODULES.md`
10. `docs/ROADMAP.md`
11. documento canónico del módulo a modificar
12. `docs/ARCHITECTURE.md`
13. `docs/ORDER_DATA_INTEGRITY.md`
14. `docs/AUTH_ROLES_AND_PUBLIC_APP.md`
15. `docs/CONFIGURATION.md`
16. `docs/DRIVERS.md`
17. `docs/PAYMENTS_AND_CASH.md`
18. `docs/METRICS_AND_TRACKING.md`
19. `docs/PUSH_NOTIFICATIONS.md`
20. `docs/MAPS_VISUAL_SYSTEM.md`
21. `docs/COUPONS.md`
22. `docs/CLUB_POINTS.md`
23. `docs/DEPLOYMENT.md`
24. `prisma/schema.prisma`
25. archivos del módulo que se vaya a modificar.

Después revisar commits recientes de `main`.

## Ciclo de hardening en curso

El checklist canónico vive en `docs/HARDENING_CHECKLIST.md`.

Regla obligatoria durante este ciclo: trabajar **un punto a la vez** y no iniciar el siguiente hasta que el punto actual esté implementado, validado, documentado y el usuario autorice continuar.

Estado al 2026-10-26:

- #1 Builds reproducibles: completado;
- #2 CI automatizada: completado;
- #3 Pruebas automatizadas críticas: completado (31 tests / 5 archivos);
- #4 Baseline Prisma + migraciones seguras: completado y redeploy final confirmado;
- #5 Backups y restauración verificada: completado; Google Drive remoto, backup horario/diario y restore real validados.
- #6 Seguridad de sesiones y rate limiting: completado y validado en producción;
- #7 Idempotencia de operaciones críticas: completado y validado en producción.
- #8 Audit Log: completado y validado en producción.
- #9 Observabilidad: completado y validado en producción.
- ajuste previo a #10 — pedidos programados/fecha efectiva de venta: validado en producción;
- #10 Refund / devoluciones auditables: implementación base desplegada; revisión integral previa a pruebas detectó correcciones de consistencia agrupadas en PR #7, integradas en main mediante PR #7 el 2026-10-29; validación productiva final pendiente de evidencia.

Si se retoma el proyecto en una nueva conversación, continuar desde el primer punto no completado del checklist.

## Backups verificados

Documento canónico: `docs/BACKUPS_AND_RECOVERY.md`.

Estado operativo:

- RPO objetivo 1 hora;
- RTO objetivo 2 horas;
- backup horario remoto con retención 48;
- backup diario remoto con retención 30;
- proveedor Google Drive `Alentó Pizza Backups`;
- restore real validado en PostgreSQL temporal;
- `npm run db:verify-restore` confirmó lectura correcta de datos;
- servicio temporal eliminado al terminar.

Nunca probar Restore sobre `alento-db`.

## Seguridad #6 completada

Documento canónico: `docs/SECURITY_HARDENING.md`.

Estado:

- `User.sessionVersion` implementado;
- middleware interno valida usuario/roles/versión contra DB;
- sesiones legacy se migran silenciosamente;
- rate limiting persistente implementado;
- migración Prisma aplicada;
- CI completo verde con 35 tests;
- revocación inmediata validada en producción con colaborador no ADMIN.

El siguiente punto es #7 Idempotencia de operaciones críticas y no debe iniciarse sin autorización explícita del usuario.

## Idempotencia #7 completada

Documento canónico: `docs/IDEMPOTENCY.md`.

Estado:

- `Idempotency-Key` implementado para pedidos POS, pedidos WEB y pagos;
- claves/hash persistidos con índices únicos;
- advisory lock para creación de pedidos;
- row lock + recálculo de saldo para pagos;
- replays no repiten efectos secundarios;
- hotfix Prisma para retorno `void` del advisory lock aplicado;
- **44 tests / 8 archivos**;
- CI completo verde;
- pedido POS, pedido WEB, registro de pagos y eliminación de pagos validados en producción.

El siguiente punto es #8 Audit Log y no debe iniciarse sin autorización explícita del usuario.

## Audit Log #8 completado

Documento canónico: `docs/AUDIT_LOG.md`.

Estado:

- modelo `AuditLog` y migración aplicados;
- append-only reforzado mediante trigger PostgreSQL;
- sanitizador de secretos central;
- auditoría transaccional para pedidos, descuentos, pagos, Caja, usuarios/roles, cupones y configuración;
- Cocina y Repartidor cubiertos en sus transiciones directas de estado;
- pantalla ADMIN `/auditoria`;
- API ADMIN de solo lectura;
- AuditLog incluido en verificación de restore;
- presentación visible en español Colombia mediante `src/lib/auditPresentation.ts`;
- validación productiva real confirmada:
  - pedido #801: Horneando → Listo;
  - pago real de $14.900 en Efectivo;
  - actor, fecha, entidad y origen correctos;
- CI final del #8: `40605413080`, 10 archivos / 51 tests, build verde.

El #9 Observabilidad ya está implementado; falta validarlo en producción antes de iniciar #10.

## Observabilidad #9 completada

Documento canónico: `docs/OBSERVABILITY.md`.

Estado:

- request IDs por solicitud;
- logs estructurados JSON;
- modelo `OperationalIncident`;
- agregación por fingerprint;
- resolución y reapertura automática;
- captura frontend y backend;
- `GET /api/health` ampliado;
- pantalla ADMIN `/salud-sistema`;
- monitoreo de PostgreSQL, Notifier, Web Push, Google Maps, jobs, Push y webhooks;
- incidentes incluidos en `db:verify-restore`;
- migración `20261028001500_observability_operational_incidents`;
- CI final `40610330977`: 11 archivos / 54 tests, cero drift y build verde;
- validación productiva:
  - Sistema operativo con 0 alertas activas;
  - alerta segura generada correctamente;
  - estado cambió a Operativo con alertas;
  - alerta visible con diagnóstico;
  - alerta marcada como resuelta;
  - sistema volvió a 0 advertencias;
  - alerta visible en resueltas recientemente.

El usuario autorizó iniciar #10 el 2026-10-27. El PR #6 fue mergeado a `main` con Quality CI `40615841655` en verde y el redeploy en EasyPanel fue confirmado por el usuario. No debe considerarse cerrado hasta validar el flujo productivo de devoluciones.

## Pedidos programados — ajuste previo a #10

Estado: implementado, CI verde y validado en producción por el usuario.

Quality CI: `40614116593` — 11 archivos / 56 tests, cero drift y build verde.

Regla comercial:

```text
pedido inmediato  → fecha de venta = createdAt
pedido programado → fecha de venta = scheduledFor
```

Consecuencias:

- Caja ya no atribuye una venta futura al día en que se creó;
- la venta aparece en el día programado;
- el dinero real continúa entrando por `Payment.paidAt`;
- pagos reales se bloquean si el pedido está programado para otro día;
- estados/Cocina/reparto se bloquean hasta 30 minutos antes;
- el pedido permanece visible y puede editarse, reprogramarse, imprimirse o cancelarse.

Pedido de validación sugerido:

- usar el pedido programado real existente;
- comprobar Caja Hoy;
- comprobar Caja para su fecha programada;
- comprobar tarjeta PROGRAMADO y bloqueos de cobro/estado.

No iniciar #10 hasta cerrar esta validación.

## Fuente de verdad

Orden de prioridad:

```text
1. comportamiento actual del código
2. prisma/schema.prisma
3. documento canónico del módulo
4. CURRENT_STATE / ROADMAP
5. historial de commits
6. historial de chats
```

Si documentación y código discrepan, verificar el comportamiento real y actualizar la documentación en el mismo bloque.

## Protocolo de cambio seguro

Alentó App está en producción. Antes de modificar cualquier módulo:

1. leer `AGENTS.md` y el documento canónico del módulo;
2. buscar primero si la acción, regla, componente, endpoint, parser, validador o helper ya existe;
3. identificar y reutilizar la fuente de verdad existente antes de crear un flujo nuevo;
4. revisar los archivos de UI, API, tipos y helpers directamente relacionados;
5. revisar `prisma/schema.prisma` si el cambio toca persistencia;
6. buscar referencias del tipo, campo, estado o función que se va a cambiar;
7. revisar los commits recientes del área para detectar decisiones todavía en transición;
8. definir explícitamente qué comportamiento actual debe permanecer intacto.

Durante la implementación:

- preferir una solución de sistema sobre parches aislados, pero aplicar cambios incrementales que no arriesguen la operación actual;
- si existe una forma más simple, mantenible o coherente con la arquitectura, explicarla y usarla salvo que contradiga una decisión explícita;
- mantener una única fuente de verdad para tipos y reglas compartidas; si existe una implementación reutilizable, extenderla en vez de crear un flujo paralelo;
- no duplicar helpers, tipos globales o lógica de Google Maps/autenticación si ya existe un módulo compartido;
- si una decisión afecta varias superficies, actualizar todas en el mismo bloque: UI, API, persistencia, documentación y estados derivados.

Antes de considerar terminado un cambio:

- actualizar `docs/FEATURE_INVENTORY.md` si cambió una ruta, módulo, acceso o capacidad transversal;

- buscar referencias antiguas que hayan quedado obsoletas;
- revisar inicializadores, ramas alternativas y estados vacíos;
- comprobar implicaciones para POS, WEB, Clientes, Club, Caja, Cocina o Pedidos cuando compartan datos;
- verificar si el cambio de schema requiere sincronización de Prisma y revisar `package.json`/`docs/DEPLOYMENT.md` antes de indicar pasos manuales;
- revisar TypeScript de los componentes relacionados para evitar cadenas de errores de build;
- actualizar documentación canónica y `HANDOFF.md` si cambia una regla de negocio.

En el despliegue actual, `npm run start` ejecuta `prisma migrate deploy && next start -p 3000`. Por tanto, todo cambio de `prisma/schema.prisma` debe incluir una migración nueva en `prisma/migrations`. No usar `db push` como mecanismo normal de producción.

Este protocolo existe para evitar iteraciones donde un cambio funcional correcto genere regresiones por tipos, imports, estados derivados o contratos desalineados entre módulos.
## Cambios recientes que no deben perderse — 2026-10-26

### Cupones

- `Coupon.active` es el interruptor maestro.
- `Coupon.visibleInPos` controla POS.
- `Coupon.visibleInCart` controla checkout público.
- cupones existentes: POS visible por defecto, carrito oculto por defecto.
- POS y WEB calculan elegibilidad con `normalizeOrderLine`.
- `/api/discount/eligibility` es interno; el cliente usa `/api/public-checkout/eligibility`.
- el domicilio nunca recibe descuento de cupón.
- si todo el carrito está en promoción/no elegible, la app no muestra cupones y explica que la compra no aplica.
- la selección pública de cupón vive en Entrega/Totales, no en Tus datos.

Documento canónico: `docs/COUPONS.md`.

### Rendimiento de la app pública

- `PublicMobileNav` responde visualmente desde el primer toque y precarga destinos.
- `/cart` y `/club` tienen estados `loading.tsx`.
- `/cart` carga de forma dinámica `PublicCheckoutDelivery` y `PublicCheckoutCustomer`; no volver a hacer imports estáticos sin medir el impacto.
- Club invitado no usa refresco completo periódico; autenticado usa una frecuencia más conservadora.

### Club Puntos

- `club_alento_settings.enabled` es el interruptor maestro.
- al desactivar Club: se oculta de navegación, `/club` redirige a `/menu` y se pausan nuevas acreditaciones.
- no borrar saldos/movimientos históricos al desactivar.
- desactivar Club no debe cortar otros efectos de cerrar un pedido `COMPLETED`.

### Arranque

Comando vigente:

```bash
prisma migrate deploy && next start -p 3000
```

Baseline activa:

`20261026190500_baseline`

Los backfills de ganancias de repartidor e IngredientGroup son históricos/manuales y no deben reintroducirse en cada arranque.

## Módulos cerrados

Están cerrados para la etapa operativa actual:

- Punto de venta;
- Pedidos;
- Cocina;
- Clientes;
- Menú.

Documentos canónicos:

- `docs/POS.md`
- `docs/ORDERS.md`
- `docs/KITCHEN.md`
- `docs/CUSTOMERS.md`
- `docs/MENU.md`

"Cerrado" no significa congelado para siempre. Significa que:

- el flujo aprobado ya existe;
- no se debe rediseñar por iniciativa propia;
- bugs sí se corrigen;
- pequeñas mejoras visuales sí pueden hacerse;
- cambios estructurales requieren solicitud explícita;
- toda modificación debe respetar reglas de no regresión.

## Mapa para reconstrucción

### Punto de venta

Ruta: `/interno`

La raíz `/` corresponde a la experiencia pública del cliente.

Entrada principal:

- `src/components/StructuredPosPageV2.tsx`

Dependencias críticas:

- `GET /api/catalog`
- `POST /api/orders`
- `src/lib/orderLineNormalizer.ts`
- `src/lib/orderConfiguration.ts`
- `src/lib/orderCode.ts`

Responsabilidad: construir una orden válida y estructurada.

### Pedidos

Ruta: `/pedidos`

Archivos principales:

- `src/app/pedidos/page.tsx`
- `src/components/OrdersCardsDashboardV3.tsx`
- `src/components/OrderEditStructuredAdder.tsx`
- `src/components/ActionConfirmModal.tsx`

Responsabilidad: administrar una orden ya creada, pagos, cliente, impresión, cancelación, eliminación y estados posteriores a Cocina.

### Cocina

Ruta: `/cocina`

Archivos principales:

- `src/app/cocina/page.tsx`
- endpoints de prepared/status en `src/app/api/orders/[id]/...`
- `src/lib/orderPresentation.ts`
- `src/lib/orderWorkflow.ts`

Responsabilidad: preparación, no finanzas.

### Clientes

Ruta: `/clientes`

Archivos principales:

- `src/app/clientes/page.tsx`
- `src/app/api/customers/**`
- `src/lib/customerCsv.ts`

Responsabilidad: CRM operativo, historial y administración de datos.

### Menú

Ruta: `/interno/menu`

Archivos principales:

- `src/app/interno/menu/page.tsx`
- `src/app/api/menu-admin/route.ts`
- `src/app/api/catalog/route.ts`

Responsabilidad: administrar el catálogo que consume POS.

Regla crítica:

```text
Category.name = nombre visible
Category.slug = identificador interno estable
Product.categoryId = relación real
Product.type = comportamiento estructural
```

No confundir estos conceptos.

## Dependencias entre módulos

```text
Menú
  ↓
/api/catalog
  ↓
POS
  ↓
Order + OrderItem.configuration
  ↓
Pedidos
  ↓
Cocina
  ↓
Estados posteriores / Caja
```

Clientes se relaciona con Order mediante `customerId`, pero no debe ser utilizado como usuario interno.

## Integridad estructurada

Cada orden debe guardar de forma estructurada qué se vendió.

No reemplazar configuración por texto de ticket.

Pizzas y combos deben conservar IDs reales y snapshots de tamaño, sabores, porciones, bordes, modificadores, grupos, opciones y cantidades.

Esta estructura alimenta:

- Cocina;
- impresión;
- edición;
- inventario futuro;
- recetas;
- costos;
- rentabilidad.

## Menú: reglas que una IA no debe inferir

- renombrar categoría no cambia slug;
- categorías base pueden moverse/renombrarse pero no eliminarse;
- categoría personalizada solo se elimina vacía;
- el orden de categorías viene de `Category.sortOrder`;
- el orden normal de productos viene de `Product.sortOrder`;
- Destacados usa `Product.featured` y orden propio en `AppSetting`;
- una categoría personalizada crea actualmente productos `STANDARD`;
- `ProductType` todavía es enum fijo;
- modificadores avanzados son backlog, no comportamiento implementado;
- extras están deshabilitados para pizzas de dos sabores hasta definir alcance por mitad.

## Pagos y Caja

Medio previsto no significa ingreso.

- `PENDING`: intención.
- `PAID`: dinero recibido.

Caja solo debe contar `PAID`.

## Consecutivo

`Order.id` es técnico.

Usar `Order.sequenceNumber` + `Order.source`.

No reutilizar números eliminados.

## Estados

Domicilio:

```text
PREPARING → PREPARED → READY → OUT_FOR_DELIVERY → ARRIVED → DELIVERED → COMPLETED
```

Recoger/Local:

```text
PREPARING → PREPARED → READY → COMPLETED
```

Cocina controla únicamente la preparación hasta `PREPARED`.

Convención operativa:

- `PREPARING` = Preparando en Cocina;
- `PREPARED` = Horneando y ya fuera del tablero de Cocina;
- `READY` = salió del horno / listo.

El hornero/operación realiza `PREPARED → READY`. No devolver esa acción a Cocina.

## Eliminaciones

### Pedido

```text
Activo → Cancelar → Eliminar
```

### Producto

No eliminar si tiene historial o dependencias de combo.

### Categoría

No eliminar categoría base.

No eliminar categoría personalizada con productos.

### Cliente

La semántica está documentada en `CUSTOMERS.md`; no extrapolar reglas de otros modelos.

## Autenticación

La primera versión ya existe.

Colaboradores:

- `User` separado de `Customer`;
- correo + contraseña;
- roles múltiples;
- cookie `alento_staff_session`;
- `/login`;
- `/usuarios`;
- middleware para páginas y APIs internas principales.

Clientes:

- navegación pública y checkout WEB disponibles sin login obligatorio;
- teléfono + OTP opcional mediante proveedor externo de Alentó;
- `CustomerAccount`;
- cookie `alento_customer_session`;
- login unificado en `/login`;
- `/cuenta`.

Variables y activación están documentadas en `docs/AUTH_ROLES_AND_PUBLIC_APP.md` y `docs/DEPLOYMENT.md`.

No confundir autorización visual con autorización server-side.

## Sistema visual de mapas

Documento canónico: `docs/MAPS_VISUAL_SYSTEM.md`.

Regla obligatoria:

- tienda/origen usa `createAlentoMapPinElement()`;
- repartidor usa `createDriverMapPinElement()`;
- domicilio usa `createDeliveryMapPinElement(orderCode)`;
- cuando el pedido ya existe, el pin del domicilio muestra su consecutivo;
- checkout o selección de dirección sin pedido usan el mismo pin rojo sin número;
- no duplicar marcadores en componentes ni volver a pines predeterminados de Google para estas entidades;
- mapas nuevos deben consumir `src/lib/alentoMapMarker.ts`.

## Métricas e integraciones

Documento canónico: `docs/METRICS_AND_TRACKING.md`.

`/metricas` ya está implementado y separa:

- métricas internas propias de Alentó;
- integraciones externas de medición/publicidad.

Archivos críticos:

- `src/app/metricas/page.tsx`;
- `src/lib/publicAnalytics.ts`;
- `src/components/PublicTracking.tsx`;
- `src/lib/trackingSettings.ts`;
- `src/app/api/metrics/**`.

Reglas de no regresión:

- la analítica interna no depende de Meta/Google/TikTok/Clarity;
- una plataforma no debe conectarse a la vez de forma directa y mediante GTM;
- los eventos de checkout/compra conservan líneas reales del carrito;
- UTM tiene prioridad sobre referrer;
- el consentimiento externo no bloquea la compra;
- “Guardar y probar” valida configuración técnica, pero la recepción final se confirma en el panel del proveedor.

Las integraciones con marketplaces externos siguen fuera del alcance actual. No reintroducirlas experimentalmente sin acceso oficial y diseño aprobado.

## Configuración de autenticación en una instalación nueva

La autenticación ya está implementada y activa en la instalación operativa. Para una instalación nueva:

1. configurar `AUTH_SESSION_SECRET`;
2. configurar `AUTH_BOOTSTRAP_KEY`;
3. revisar el diff de Prisma y desplegar; `npm run start` ejecuta `prisma migrate deploy` automáticamente;
4. crear el primer ADMIN desde `/setup/admin`;
5. crear colaboradores desde `/usuarios`;
6. configurar `MAKE_WHATSAPP_OTP_WEBHOOK_URL` únicamente cuando se vaya a habilitar el login OTP de clientes.

## Prisma en producción

Baseline formal `20261026190500_baseline` implementada. El arranque normal ejecuta `prisma migrate deploy && next start -p 3000`. Toda evolución del schema requiere una migración versionada y validación CI; nunca usar `db push` ni `migrate reset` en producción. Ver `docs/DEPLOYMENT.md`.

## Regla obligatoria de documentación

Todo cambio funcional relevante debe actualizar:

- documento canónico del módulo;
- `CURRENT_STATE.md` si cambia estado/comportamiento;
- `ROADMAP.md` si cambia fase;
- `README.md` si cambia arquitectura/objetivo global;
- `DEPLOYMENT.md` si cambia infraestructura/Prisma.

## Al cerrar un bloque

Registrar:

- commit;
- comportamiento añadido/cambiado;
- archivos principales;
- endpoints;
- datos/modelos involucrados;
- reglas de no regresión;
- impacto de schema y migraciones versionadas aplicadas al arranque;
- prueba mínima después de redeploy.

La documentación del repositorio tiene prioridad sobre el historial de chats.

## Experiencia pública actual

Estado funcional auditado al 2026-10-24.

### Home pública

- `/` es la Home principal aprobada.
- Bienvenida de Home 1 con tema negro, icono original, eslogan, botón amarillo con borde rojo Pide ahora hacia `/menu` y acceso secundario Inicia sesión hacia `/cuenta` (login real para invitados). Diseño compacto responsive con safe-area inferior y scroll si el espacio no alcanza; ver `docs/HOME_VARIANTS.md`.
- Imagen móvil administrable `1080 × 2160 px`.
- Imagen de escritorio administrable `1920 × 1080 px`.
- Configuración en `AppSetting(public.home)`.
- La PWA inicia en `/`.

Regla de no regresión: no rediseñar la Home principal sin solicitud explícita.

### Menú, configurador y carrito

- `/menu` es el catálogo público oficial.
- `/interno/menu` es la administración interna.
- `/menu` consume `GET /api/catalog`.
- pizzas, dos sabores y combos conservan configuración estructurada;
- `/cart` conserva el carrito público persistente;
- navegación pública compartida: Menú, Carrito, Club y Perfil en la parte inferior para móvil, tablet y escritorio.

### Checkout y Google Maps

Documento canónico: `docs/PUBLIC_CHECKOUT_MAPS.md`.

Estado actual:

- Recoger en tienda es la modalidad inicial;
- Domicilio habilita Google Places y GPS solo por acción del usuario;
- dirección guardada solo para cliente autenticado y de forma no bloqueante;
- no se muestra mapa sin destino validado;
- la ruta se calcula en servidor con Google Routes;
- mapa `3:4` con ruta Alentó → cliente;
- Ruta, Domicilio y Tiempo integrados en la parte superior;
- cobertura y tarifa provienen de bandas activas del sistema.

La creación pública ya existe mediante `/api/public-checkout` y genera pedidos `source=WEB`. El endpoint recalcula productos y domicilio en servidor, crea cliente invitado cuando corresponde, reutiliza clientes existentes por teléfono sin exponer datos privados y devuelve seguimiento firmado.

`POST /api/orders` sigue siendo el flujo interno protegido y crea `source=POS`.

### Eliminación definitiva de pedidos

El módulo Pedidos permite eliminar definitivamente órdenes `CANCELED` y `COMPLETED` cuando el usuario tiene permiso `DELETE_ORDERS`.

Reglas de no regresión:

- no habilitar borrado para estados activos;
- eliminar explícitamente `ClubPointTransaction` antes de borrar un pedido finalizado;
- pagos e items se eliminan junto con la orden;
- notificaciones relacionadas usan cascada;
- un pedido finalizado borrado desaparece también de historial, métricas y puntos del cliente;
- esta acción es de mantenimiento y no sustituye Cancelar.

### Checkout público en página completa

El cierre del pedido dentro de `/cart` usa pasos de página:

- `cart`;
- `delivery`;
- `customer`.

`PublicCheckoutDelivery` y `PublicCheckoutCustomer` aceptan `fullPage`.

No volver a convertir estos pasos en modales centrados, porque Google Maps, ruta y pago requieren más espacio.

### Dirección única de clientes

Regla operativa definitiva:

- cada cliente usa una sola dirección;
- la dirección válida debe tener `formattedAddress`, `placeId`, `latitude` y `longitude`;
- POS, `/clientes` y checkout público usan Google Maps para validarla;
- si solo existe texto heredado, debe mostrarse como **Requiere actualización**;
- no mostrar selectores de Casa/Trabajo/múltiples direcciones;
- guardar o usar una dirección válida reemplaza la anterior y elimina duplicados heredados;
- `CustomerAddress` sigue siendo una relación técnica separada para conservar compatibilidad con pedidos históricos, pero operacionalmente solo se usa un registro activo por cliente.

### Regla de pedidos cancelados

- un pedido cancelado sigue visible tanto para el cliente como en su ficha interna;
- en `/clientes`, conservar siempre el histórico completo para análisis conductual;
- mostrar cantidad y porcentaje de cancelaciones como métrica separada;
- nunca mezclar cancelaciones con compras válidas, ticket promedio, frecuencia o total comprado;
- un pedido cancelado sigue visible en el historial del cliente con etiqueta `CANCELADO`;
- no cuenta dentro de las métricas de pedidos/compras válidas;
- nunca debe sumar puntos Club;
- al cancelar, eliminar cualquier `ClubPointTransaction` ligado al pedido;
- al calcular saldo Club, ignorar movimientos cuyo pedido esté `CANCELED`;
- esta doble protección cubre tanto flujo nuevo como datos históricos inconsistentes.

### Club Alentó

- `/club` funciona como invitado y autenticado;
- tasa predeterminada: 5% del subtotal elegible;
- domicilio no suma;
- 1 punto = $1 COP;
- compra mínima predeterminada de canje: $14.900;
- acreditación al quedar pagado y COMPLETED;
- el canje transaccional completo sigue pendiente.

### Pedido activo del cliente

Convención de estados visible desde 2026-09-22:

- `PREPARING` = Preparando;
- `PREPARED` = Horneando;
- al entrar en `PREPARED`, el pedido desaparece de Cocina;
- `READY` = Listo / Listo para recoger;
- la transición `PREPARED → READY` la realiza el hornero/operación;
- no crear un nuevo enum HORNEANDO salvo que una necesidad futura requiera distinguir técnicamente cocción de PREPARED.

Clientes autenticados:

- `GET /api/auth/customer/active-order` devuelve hasta 5 pedidos activos de la sesión, ordenados del más antiguo al más nuevo;
- `PublicActiveOrderBanner` se reutiliza en `/menu` y `/cart`;
- usa 4 etapas según modalidad;
- nunca debe buscar pedidos por un teléfono arbitrario cuando existe sesión;
- el teléfono verificado queda bloqueado en checkout mientras la sesión esté activa.

Invitados:

- no reciben el banner interno;
- el popup final explica que el seguimiento llegará por mensaje;
- pueden abrir el enlace firmado inmediatamente;
- se ofrece iniciar sesión para incorporar el seguimiento a la experiencia de la app.

Efectivo:

- `cashReceived` es opcional;
- solo validar monto mínimo si el cliente decidió escribirlo;
- no bloquear Confirmar compra por dejar ese campo vacío.

### Repartidor y seguimiento

- `Order.driverId` y `driverAssignedAt` ya existen;
- asignación a DRIVER o legacy DISPATCH;
- enlace firmado para el repartidor;
- `/repartidor/pedido/[token]`;
- checklist obligatorio antes de salir;
- el checklist de productos del repartidor se persiste en `OrderItem` y queda asociado al `driverId` que lo verificó;
- el checklist ya no usa `localStorage`: dos dispositivos abiertos con la misma orden ven el mismo avance mediante la base de datos y el refresco automático;
- una reasignación de repartidor no reutiliza como válidos los checks hechos por el driver anterior;
- **Compartir ubicación en tiempo real** es obligatorio antes de `READY → OUT_FOR_DELIVERY`;
- el cliente usa `navigator.geolocation.watchPosition()` y mantiene una lectura GPS activa;
- el endpoint de estado exige checklist completo + lectura GPS válida de máximo 60 segundos para aceptar `OUT_FOR_DELIVERY`;
- la ubicación del repartidor se persiste en `Order.driverLatitude / driverLongitude / driverLocationAccuracy / driverLocationUpdatedAt`;
- flujo del pedido para driver: `READY → OUT_FOR_DELIVERY → ARRIVED → DELIVERED`;
- al confirmar `DELIVERED`, la ficha se cierra y el repartidor vuelve a `/repartidor`; cualquier segundo dispositivo abierto en esa orden también termina redirigido al refrescar;
- `/repartidor` es la home exclusiva del DRIVER/DISPATCH autenticado;
- disponibilidad del repartidor: `User.driverAvailable` + última ubicación general en `User.driverLatitude / driverLongitude / driverLocationAccuracy / driverLocationUpdatedAt`;
- **Activo** habilita GPS general y autoasignación; **Inactivo** apaga el watch local y limpia la ubicación general del servidor;
- la home muestra todos los domicilios en proceso; los no asignados en estados `CONFIRMED / PREPARING / PREPARED / READY` se pueden autoasignar;
- Solicitudes consulta cambios cada 2.5 s; cuando aparece un domicilio nuevo el mapa se reencuadra una sola vez para incluir el nuevo pin sin volver a bloquear la navegación libre del repartidor;
- el mapa muestra también el origen oficial **🏠 Alentó Pizza** usando las coordenadas guardadas en `pos_settings.store`;
- las tarjetas del carrusel son solo de acceso: al tocar tarjeta o pin se abre el detalle completo (cliente, dirección, productos, pago y totales);
- **Autoasignarme** vive únicamente dentro del detalle de la solicitud; no reintroducir la acción directa en la tarjeta;
- la autoasignación usa una actualización atómica con `driverId: null` para evitar que dos repartidores tomen el mismo pedido;
- pedidos ya asignados a otro repartidor siguen visibles pero no se pueden reclamar; los propios permiten abrir directamente su ficha;
- navegación inferior exclusiva del repartidor: **Solicitudes / Desempeño / Cartera**; Desempeño y Cartera ya consumen `/api/repartidor/finances` y muestran entregas, ganancias, pagos y saldo;
- `/seguimiento/[token]` se refresca automáticamente;
- durante `OUT_FOR_DELIVERY`, el seguimiento del cliente muestra nombre del repartidor, distancia restante, ETA y mapa en vivo con la moto;
- el endpoint firmado `/api/seguimiento/[token]/delivery-live` expone únicamente la ubicación de esa orden y puede recalcular ruta con Routes API;
- el cliente consulta ubicación con mayor frecuencia y recalcula ruta/ETA con menor frecuencia para no sobrerrequerir Google Routes;
- cuando el repartidor marca `ARRIVED`, el módulo de mapa del cliente desaparece al refrescar el estado.

El siguiente paso del rastreo puede ser mejorar animación/heading de la moto y decidir cuánto tiempo conservar o anonimizar la ubicación histórica.

### Datos del cliente en checkout

- comprar como invitado no exige login;
- nombre y teléfono son obligatorios para finalizar;
- si existe sesión de cliente, nombre/teléfono/correo se autocompletan;
- si el cliente escribe un teléfono y quiere recuperar datos previos, debe verificarlo por WhatsApp antes de mostrar información guardada;
- la verificación crea/usa `CustomerAccount` y deja la sesión iniciada;
- un invitado sin verificación puede completar la compra y queda asociado al `Customer` operativo por teléfono;
- nunca exponer nombre, correo o direcciones solo por consultar un teléfono públicamente.

### Regla al continuar

No crear una segunda lógica pública para precios, combos, rutas o pedidos. El flujo WEB reutiliza `normalizeOrderLine`, configuración estructurada, bandas de domicilio, consecutivo global y estados existentes.


## Límite entre núcleo y módulos exclusivos

Antes de preparar una versión para terceros, leer `docs/ALENTO_EXCLUSIVE_MODULES.md`.

No considerar parte del núcleo genérico:

- receta/preparación de masa de Alentó;
- plantillas e infraestructura Meta/WhatsApp/notifier de Alentó;
- integración Chatwoot de la instalación actual.

Estas capacidades pueden existir en el repositorio operativo de Alentó sin convertirse por ello en requisitos de una distribución comercial genérica.


## Refund / devoluciones auditables #10

Estado: implementado en `main` mediante PR #6. Quality CI `40615841655`: ✅ success. Merge commit: `bf542cf622218e0dad9acf3c82ec227abb14678e`. Pendiente redeploy y validación productiva.

Reglas clave:

- el cobro original se conserva;
- `PaymentRefund` registra la salida real por separado;
- refund parcial y total;
- idempotencia obligatoria;
- Caja conserva la entrada en `paidAt` y descuenta la devolución en `refundedAt`;
- cierre de Caja usa el neto con devoluciones;
- saldo del pedido usa dinero neto recibido;
- cancelar un pedido cobrado solo es posible cuando el neto recibido llega a cero;
- no se permite eliminar físicamente un pago que ya tenga devoluciones;
- Auditoría registra `PAYMENT_REFUNDED`.

Documento canónico: `docs/PAYMENTS_AND_CASH.md`.

## Revisión integral #10 antes de pruebas productivas

Antes de ejecutar pruebas reales se auditó la propagación de refunds por Pedidos, estados, Caja, cierre, middleware, analítica de medios, eliminación y restore.

PR #7 (`hotfix-10-refund-canceled-cash-history`) corrige:

- conservación del cobro histórico después de refund total + cancelación;
- alcance de Caja y cierre con fuente compartida;
- acceso CASHIER al endpoint refund;
- validación de COMPLETED por dinero neto recibido;
- replays y recálculos de saldo conscientes de refunds;
- bloqueo explícito de eliminación definitiva si existen devoluciones;
- preservación del historial en estadísticas de medios;
- verificación de `PaymentRefund` en restore;
- documentación canónica desactualizada.

PR #7 integrado el 2026-10-29; CI verde en main. Confirmar despliegue y validación productiva final del #10, sin confundir merge con prueba funcional.

## Home 1 / Home 2 — 2026-11-29

Home 1 conserva las rutas públicas oficiales. Se incorpora Home 2 como laboratorio experimental en `/home2`, inicialmente ADMIN y posteriormente abierto por URL directa, con navegación y estilos propios, menú de referencia de solo lectura y secciones reservadas. Diseño final, configuradores, carrito aislado y selector de versión en Ajustes pendientes de propuesta y aprobación. Ver `docs/HOME_VARIANTS.md`. No se modifica checkout, catálogo ni schema.

## Home 2 navideña — 2026-11-29

Primera iteración visual experimental, accesible por URL directa sin autenticación: portada con botón Pide ahora e inicio de sesión de prueba, imágenes vigentes de Personalización, menú real con búsqueda, categorías y detalle, configuradores compartidos y carrito temporal aislado en memoria; Club respeta habilitación real. No se crean pedidos, pagos, OTP ni cambios en Home 1. Pendientes: validar en navegador y aprobar ajustes, checkout simulado y selector de versión. Ver `docs/HOME_VARIANTS.md`.

Acceso de prueba Home 2: público por URL directa desde 2026-11-29 por autorización del responsable. Se conserva noindex, aislamiento de carrito y simulación de cuenta; no se habilita checkout real. Home 1 y permisos internos permanecen intactos.

## Acceso de clientes por WhatsApp — 2026-11-29

Actualización visual aprobada de `/login`: ingreso sin contraseña mediante WhatsApp, CTA amarillo y beneficios claros; botón Iniciar como colaborador conservado, fondo administrable e icono original. Ver `docs/AUTH_ROLES_AND_PUBLIC_APP.md`. Sin cambios en contratos de autenticación. Validación productiva pendiente.

Ajuste visual aprobado del acceso de colaboradores: campos con iconos y control mostrar/ocultar contraseña, botón amarillo con borde rojo, retorno a acceso de clientes. Se elimina Volver al menú de ambos modos de `/login` y se conserva navegación inferior. Sin cambios de autenticación. Ver `docs/AUTH_ROLES_AND_PUBLIC_APP.md`.

## Centro de notificaciones PWA — 2026-11-29

Etapas 1–3: interfaz por cuatro vistas, conteos completos de suscripciones, audiencias vinculadas/anónimas, paginación server-side, filtros, revisión antes del envío y prueba genérica de un único dispositivo. Historial con estado parcial derivado. Sin cambios en esquema, VAPID, WhatsApp ni flujos transaccionales. Pendientes fiabilidad avanzada y programación; ver `docs/PUSH_NOTIFICATIONS.md`.

Ajuste comercial del Centro Push (2026-11-29): creación manual limitada a clientes (todos, vinculados, sin vincular) y domiciliarios, validada en servidor; historial y diagnóstico de otros roles conservados. Estado Web Push y Actualizar integrados en el encabezado de marca. No altera avisos operativos automáticos ni base de datos. Ver `docs/PUSH_NOTIFICATIONS.md`.

## Autorización contextual Push — 2026-11-29

Consentimiento comercial separado de avisos operativos; autorización desde seguimiento firmado y confirmación, control en perfil, exclusión de dispositivos staff en campañas, origen y métricas por dispositivo, deduplicación de hitos de pedido. Migración aditiva `20261129230000_order_push_consent`; realizar backup previo, verificar CI y `prisma migrate deploy` durante el arranque. Se conservan suscripciones y claves VAPID; no se presumen permisos comerciales antiguos. Ver `docs/PUSH_NOTIFICATIONS.md`. Validación productiva pendiente.


Depuración selectiva Push disponible mediante `npm run push:cleanup-legacy` (diagnóstico sin escritura). Aplicación manual con backup y huella de confirmación, después de migración de consentimiento. Conserva permisos internos, clientes con entrega aceptada, pedidos activos/vinculados e historial. No ejecutada en producción. Ver `docs/PUSH_NOTIFICATIONS.md`.

Archivo reversible de campañas Push: acciones `PUSH_CAMPAIGN_ARCHIVED` y `PUSH_CAMPAIGN_RESTORED` auditadas; campañas archivadas fuera de métricas comerciales y resumen, recuperables desde Historial. Migración aditiva `20261130010000_push_campaign_archive`. Conserva historial, aperturas, suscripciones y avisos operativos. Ver `docs/PUSH_NOTIFICATIONS.md`.

### Claridad del panel de audiencias

Diseño aprobado del resumen Push: separación de audiencias disponibles y composición, iconos de interfaz, conteos explícitos de dispositivos, clientes identificados únicos, explicación de permisos y estado vacío de audiencia comercial. El total incluye vinculados y sin vincular; no debe sumarse otra vez. Los equipos no clasificables pueden quedar fuera del desglose móvil/PC. El acceso desde el resumen restablece filtros anteriores para mostrar la audiencia seleccionada. Se reutilizan datos de la API y las mismas descripciones en creación de campaña. No se cambia la elegibilidad, los permisos, las métricas de archivo, el motor Push ni el esquema de base de datos. Sin logos generados. Validación visual pendiente de despliegue.

## Centro de marketing WhatsApp — primera entrega

Navegación Marketing y comunicaciones con Push, Campañas WhatsApp y Automatizaciones. `customerCommercialSegment.ts` comparte la señal de Clientes y el resumen server-side de audiencias; se mantiene la regla histórica, incluidos pedidos no cancelados. Clientes lista hasta 1000 registros; el resumen comercial consulta todos, por lo que puede diferir por alcance. Teléfono presente no implica válido ni autorizado. Borradores persistentes y auditados con `WhatsAppMarketingTemplate` (migración aditiva `20261130020000_whatsapp_marketing_drafts`), categoría Marketing implícita, variable de nombre, encabezado planeado, pie y URL fija. No se envían mensajes; Meta sigue siendo fuente de aprobación. Pendientes: consentimiento WhatsApp independiente y revocación, catálogo aprobado sincronizado, imágenes y envío de prueba, cola comercial, límites, métricas e historial real. No altera Notifier ni automatizaciones vigentes. Backup previo y CI antes de desplegar.

## Indicador de desarrollo — 2026-12-01

Campañas WhatsApp muestra una etiqueta «Módulo en desarrollo» junto al título y un aviso de funciones en construcción, en todas sus pestañas. Se conserva el aviso de preparación comercial y el bloqueo de envíos; no se modifican APIs, permisos, datos ni otros canales. Cambio visual reversible, sin migración. Validación visual en producción pendiente.

### Inventario — piloto de bebidas (2026-12-01)
Revisar docs/INVENTORY.md. Primero validar migración y Quality CI, luego activar una bebida con conteo inicial y sin pedidos abiertos. Validar POS, WEB, combo, edición, cancelación y pausa. Desplegar manualmente alento-app con backup previo; no activar otras referencias antes de verificar. No se modifican pagos ni recetas.

### Inventario — simplificación operativa (2026-12-01)
Validar compra rápida de una bebida, registro por pagar, Caja cerrada, conteo y salida manual; ver docs/INVENTORY.md. No requiere migración nueva. Facturas multirreferencia quedan pendientes.

### Inventario — tarjetas de existencias (2026-12-01)
Tarjetas amplias, estados explícitos y accesos directos a Compra y Salida manual/Conteo existente. Cambio de presentación y preselección de formulario, sin nueva migración ni modificación de reglas. Validación visual y navegación pendientes en producción. Ver docs/INVENTORY.md.

### Inventario — tarjetas compactas y modales (2026-12-01)
Reemplaza la presentación amplia previa por cuadrícula de 1 a 4 columnas según ancho útil, indicadores compactos y Nuevo insumo junto a las pestañas. Nuevo insumo, ingreso, salida y conteo usan modales que reutilizan el flujo de guardado y las validaciones existentes. No cambia esquema, API, permisos, descuentos de bebidas ni Caja. Validar Quality CI antes de desplegar manualmente alento-app, y comprobar escritorio/móvil, errores de guardado, cierre, compra de 12 unidades y piloto POS/WEB. Ver docs/INVENTORY.md. Validación productiva pendiente.

### Inventario — notificaciones flotantes (2026-12-01)
Se elimina el banner permanente del piloto; las confirmaciones aparecen superpuestas y se cierran automáticamente tras 3 segundos o con X. Errores de formularios permanecen dentro del modal y errores externos se muestran flotantes con cierre manual. Sin cambios operativos ni migración nueva. Validar Quality CI y comportamiento visual antes de cerrar la mejora. Ver docs/INVENTORY.md.

### Inventario — legibilidad de tarjetas (2026-12-01)
Etiquetas e iconos de categoría con color fijo, estados independientes del tipo, STOCK MÍNIMO con cantidad y unidad en la misma línea cuando hay espacio, acciones INGRESO / SALIDA y NUEVO INSUMO en mayúsculas. Se conservan modales, cuadrícula, notificaciones flotantes y reglas de negocio. Ver docs/INVENTORY.md; validación visual y Quality CI pendientes. Sin migración nueva.

### Inventario — historial y compras pendientes (2026-12-01)
Historial de tres paneles adaptables, tarjetas compartidas con Compras, etiquetas de categoría coherentes con Existencias, cantidad con signo y saldo posterior histórico claramente diferenciados. Se conservan datos y flujo de pago existente; no se modifica API ni esquema. Ver docs/INVENTORY.md y checklist visual en docs/UI_VISUAL_SYSTEM.md. Quality CI y validación productiva pendientes.

### Inventario — ficha individual de trazabilidad (2026-12-01)
Etapa 1 aprobada: modal amplio desde tarjeta, Movimientos/Compras/Ventas y costos con fechas y 25 registros por página; API de lectura protegida por ADMIN/CASHIER. Totales de rango y saldo histórico separados; precios directos de líneas de pedidos actuales con mapa capturado, no cobros, ni atribución de combos, ni costo histórico de salidas. No cambia el descuento automático ni Caja; sin migración. Pruebas agregadas de filtros; Quality CI, integración PostgreSQL y validación productiva pendientes. Etapa 2 (costos y utilidad) necesita propuesta y aprobación. Ver docs/INVENTORY.md.

### Inventario — costo de existencias y ficha simplificada
Movimientos y Compras sin importes comerciales. Valoración a costo promedio reconstruido desde movimientos y bases administrativas auditadas; no modifica ventas, Caja ni stock. Migración aditiva 20261202010000_inventory_cost_basis; backup previo y Quality CI. Pruebas de integración y validación productiva pendientes. Ver docs/INVENTORY.md.

### Inventario — preparaciones internas
Recetas y costos, ADN, salsa configurable, integración de DoughPreparation con lotes, planificación por harina o bolas, registro atómico y valoración por costo promedio, corrección auditada restringida. ADMIN configura/revierte; Cocina contabiliza sin costos visibles. Migración aditiva 20261202020000_inventory_production; conservar backup y validar Quality CI/integración antes de desplegar. No se activa descuento de ingredientes por venta. Ver docs/INVENTORY.md; configurar referencias y cantidades reales de salsa primero.

### Inventario — edición y equivalencias
Lápiz ADMIN en tarjetas, editor compartido y unidades protegidas por historial/vínculos. Recetas y movimientos usan selector con búsqueda; conversiones G/ML por peso medido, aplicadas antes de consumir y valorar. Migración aditiva 20261202030000_inventory_unit_equivalence; ver docs/INVENTORY.md. Validación CI e integración pendientes.

### Correctivo de compilación y agua de masa
Proyección común de insumos/resultados en API de producción; agua de masa en ML con compatibilidad G histórica (aproximación exclusiva para agua). Sin migración adicional; verificar Quality CI y despliegue antes de continuar. Ver docs/INVENTORY.md.

### Cocina — preparación y borradores
Rediseño de /masa conforme propuesta aprobada: tres tarjetas, tamaños, tabla de borradores/lotes, formulario compartido y registro directo con confirmación. DELETE de borradores sin lote auditado y protegido por bloqueo; lote registrado/revertido no editable ni eliminable. VER LOTE reutiliza consulta por ID. Sin migración adicional. CI, integración PostgreSQL y validación visual pendientes. Ver docs/INVENTORY.md.

### Correctivo de consulta de lotes
El build de 75ace0e falló en la inferencia de argumentos de Prisma. Se uniforma la consulta sin cambiar el contrato de GET y se agregan pruebas de regresión; se limpia el mock de DELETE entre casos. Sin migraciones. Confirmar build completo del nuevo commit antes de desplegar en EasyPanel. Ver docs/INVENTORY.md.

### Cocina — presentación de gramajes
Modal de masa según propuesta aprobada: tarjetas de tamaños, resumen G/KG, ingredientes con cantidades redondeadas para pesaje, precisión exacta en revisión/detalle cuando difiere y excepción para dosis inferiores a 1. Solo UI y pruebas; fórmula, API y valoración intactas. Ver docs/INVENTORY.md. Validar build y responsive antes del despliegue.

## Recetas comerciales de pizza (2026-12-02)
Configuración ADMIN en Inventario > Recetas y costos > Especialidades: bases por tamaño, especialidades, adicionales y bordes, avance por tamaño, selector de insumos, cantidades en unidad base, condición por canal y etapa producción/empaque. Usa IDs del catálogo. Las masas se vinculan por diámetros oficiales 20/27/36/41 CM a las salidas de DOUGH; se requiere 1 masa correcta para confirmar la base. No se inventan cantidades. Queso, salsa y empaques se seleccionan manualmente. Especialidad hereda base y agrega ingredientes o sustituye cantidades heredadas (0 excluye), sin sustituir masa. Adicional y borde registran consumos incrementales, incluso cero con confirmación explícita. Cambiar base vuelve a borrador las especialidades confirmadas. Guardar y confirmar son exclusivamente administrativos.
GET/POST /api/inventario/recetas-pizza: SAVE y ESTIMATE. Control de revisión y bloqueos, unidad/categoría protegidas por vínculo, auditoría, costo promedio vigente por canal calculado en servidor. Costo pendiente si faltan datos. No modifica saldos, movimientos, pedidos, precios ni Caja. No activa descuentos ni reservas. Bebidas conservan comportamiento vigente. Mitades, combos, Arma Tu Pizza, consumo real por estado, mermas y costos históricos requieren fase posterior aprobada. Migración aditiva 20261202040000_inventory_pizza_recipes, sin backfill ni variables nuevas. Validar lint, typecheck, test, build, migración, permisos, concurrencia, condiciones, costos y responsive antes de desplegar. Ver docs/INVENTORY.md.

### Correctivo del configurador de recetas (2026-12-02)
El build de 6f73fa0 falló antes de TypeScript por cuatro expresiones JSX inválidas en InventoryPizzaRecipes.tsx (className de etiquetas responsivas). Quality CI 46988644442 confirmó el error de análisis en ESLint; instalación, validación Prisma, migraciones en PostgreSQL temporal y comparación de esquema habían pasado. Se corrigen las cuatro expresiones sin cambios de comportamiento, datos ni migraciones. Verificar Quality CI del commit exacto con lint, TypeScript, tests y build exitosos antes de desplegar; no sustituir esta comprobación por pruebas aisladas. No activar consumo automático de pizzas.

## Recetas comerciales unificadas y acompañantes
- Recetas comerciales reemplaza el nombre Especialidades; editor de insumos/cantidad/unidad y costo único, sin selector de canal ni etapa. Todas las líneas nuevas tienen condición ALL y etapa derivada en servidor por categoría Empaques/Producción. Las unidades provienen de inventario. No cambia el consumo de bebidas.
- SIDE identifica una porción de producto STANDARD activo de Antojos mediante productId, sizeId=0; sin herencia de base de pizza. Admite masas elaboradas en su unidad entera o insumos de preparación ya existentes; no presupone cantidades ni fracciona bolas. Palitos con queso y Canelones se obtienen del catálogo, sin duplicarlos. Si existen variantes activas se bloquea su guardado hasta definir recetas por variante. Una receta SIDE confirmada requiere al menos un insumo. No crea referencias ni modifica catálogo.
- Las condiciones antiguas se conservan almacenadas hasta aceptar explícitamente la unificación en el editor. Se muestra qué líneas requieren revisión, no se presentan como confirmadas, y se bloquea la confirmación de especialidades cuya base requiera revisión. Al guardar una base se invalidan sus especialidades como antes. El estimado unifica cantidades para todos los canales pero no ofrece total definitivo si quedan condiciones antiguas por revisar. Sin backfill de recetas. Migración 20261202050000_inventory_side_recipes solo amplía restricciones CHECK de identidad/tipo; no reescribe registros.
- Configuración administrativa sin reservas, descuentos de stock, cambios de pedidos, precios o Caja. Verificar Quality CI del commit exacto, incluyendo migración, lint, TypeScript, tests y build, antes de EasyPanel. Pruebas de identidad SIDE, unidades, masas y condiciones históricas añadidas.

### Separación de Inventario y Cocina (2026-12-02)
ProductionWorkspace conserva una sola implementación. Inventario > Recetas y costos > Preparaciones muestra únicamente CONFIGURAR para ADMIN, con botones de ancho completo e historial de lotes en filas; no muestra REGISTRAR LOTE ni IR A COCINA. Cocina > Preparación muestra únicamente REGISTRAR LOTE (ADN/salsa) o NUEVA PREPARACIÓN (masa), incluso para ADMIN. Los diálogos también se condicionan al contexto. Historial, consulta de costos por permiso y reversión administrativa existente permanecen en Inventario; Cocina conserva borradores, pesos oficiales y registro de producción. Cambio de interfaz, no de permisos de API: CONFIGURE/REVERSE siguen reservados a ADMIN, PREVIEW/POST a ADMIN/KITCHEN. Sin migración ni cambios de fórmula, costos, movimientos o descuento automático. Validar ambos módulos con ADMIN y Cocina y Quality CI antes de desplegar.

### Navegación unificada de Recetas y costos
Una barra en ProductionWorkspace: PREPARACIONES, BASES POR TAMAÑO, ESPECIALIDADES, BORDES, ACOMPAÑANTES, ADICIONALES, BEBIDAS, en ese orden. InventoryPizzaRecipes recibe el tipo desde el contenedor; elimina el segundo menú y encabezado redundante, conserva el editor compartido, selección de tamaño/producto, costos, estados y selector de inventario. El avance de la sección y número de referencias propias seleccionadas se muestran junto al título de la receta, con actualización accesible; acciones de guardado y revisión en una franja compacta. Las unidades son de solo lectura. Cambiar de pestaña de recetas exige confirmar descarte si hay cambios sin guardar; se bloquea durante guardado/cálculo. Al cambiar de sección se reinicia la selección de tamaño/producto, no los datos persistidos. Bebidas reutiliza la vinculación existente; Cocina no muestra esta navegación. Sin cambios de API, base de datos, fórmulas, costos ni activación de descuentos. Validar navegación, descarte/cancelación, estados, responsive y Quality CI antes de EasyPanel.

### Correctivo de tipado de navegación de recetas
El build de a801804 falló en InventoryProduction.tsx:206 porque el segundo condicional JSX no excluía explícitamente DIRECT del tipo de pestaña, al evaluar también kitchen. Se añade la exclusión de DIRECT junto a PREP antes de pasar kind a InventoryPizzaRecipes. Sin aserciones de tipo, sin alterar el orden, estilos, navegación, guardado, permisos o persistencia. Verificar Quality CI completo del nuevo commit antes de EasyPanel; no requiere migración.

### Tarjetas de especialidades por tamaño
En Recetas y costos > Especialidades, el selector se reemplaza por tarjetas compactas (hasta cuatro por fila), con imágenes vigentes del catálogo e icono de pizza como alternativa, selección roja y estados por tamaño: Pendiente, Borrador, Por revisar o Configurada. Se conserva el selector de tamaño, el editor de ingredientes y el costo estimado. Se usa el orden persistente Product.sortOrder del menú (nombre e ID como desempate), sin lista fija; los nombres e IDs comerciales no se modifican. El orden original del catálogo coincide con Chicharrona, Hawaiana Clásica, Napolitana, Pollo & Champiñón, Fiesta Pepperoni, Tropical, Carnes Tradicional, Criolla Tradicional, Hawaiana Chick, La Paisa, Vegetariana y Mexicana Especial. El progreso excluye recetas que necesitan revisión de su base o condiciones. Las tarjetas reutilizan la protección de cambios sin guardar y el bloqueo durante operaciones. GET de recetas añade imageUrl y orden de catálogo; no cambia guardado, valoración, base de datos, permisos ni consumo. Pruebas de estados añadidas. Verificar Quality CI, orden real del menú y responsive antes de desplegar.

### Base protegida y editor de sabor (2026-12-02)
Las cantidades comunes solo se editan en Bases por tamaño. Las especialidades muestran base heredada compacta de solo lectura y solo admiten líneas ADD de Ingredientes o Preparaciones culinarias no heredadas, excluyendo masas, empaques, suministros y demás categorías. Se comparte el filtro entre editor y readPizzaRecipeLines; SAVE y ESTIMATE rechazan sustituciones y duplicaciones de la base aun desde clientes antiguos. Los lectores conservan soporte REPLACE histórico, pero no se permite guardarlo de nuevo. Recetas anteriores incompatibles aparecen Por revisar, con filas originales visibles y retirada explícita antes de guardar (auditoría before/after existente); no se reescriben registros automáticamente. Cambiar base sigue invalidando confirmación de especialidades. Editor más compacto, masa correcta fija, unidad de solo lectura, panel de costo con subtotales base/sabor calculados en servidor y detalle desplegable. Costos sin valoración o base sin confirmar quedan pendientes según corresponda. No se modifican cantidades guardadas, permisos, catálogo, stock, precios, Caja, ni fórmulas; sin migraciones ni descuentos nuevos. Validar Quality CI, conflicto histórico, cantidades heredadas protegidas, selector, costos y responsive antes del despliegue.

### Valoración financiera en Existencias
El resumen global solo aparece en EXISTENCIAS, debajo de navegación. Capital conocido al costo promedio, desglose por categorías reales (Aseo y Otros insumos independientes para filtrar), cobertura sobre referencias de saldo positivo, pendientes de valoración, agotados/negativos, y costo estimado para llegar al mínimo. La reposición usa exclusivamente costo promedio disponible, incluye preparaciones como costo de producción y no inventa precio de compra para agotados/negativos; es parcial o pendiente si faltan costos. Categorías y tarjeta total filtran existencias, no alteran el universo del resumen. Cada tarjeta muestra costo por unidad base y valor de saldo. Se conservan iconos, categorías, unidades, botones y trazabilidad; Compras conserva su propio saldo por pagar. GET /api/inventario?valuation=1 incorpora valoración y resumen opcionales; lectura de saldos y costos en snapshot RepeatableRead, por lotes de hasta 100 referencias positivas, reutiliza el mismo motor y selección de movimientos que la ficha individual; si falla, conserva operación de inventario y reporta incidente, sin mostrar ceros ficticios. Actualiza al volver a Existencias, al guardar movimientos/costos y con Actualizar; no es un stream en tiempo real. Sin escrituras nuevas, migración, cambios de permisos ni consumo de pizzas. Pruebas del resumen y validación CI obligatoria antes de EasyPanel.

### Anulación auditada de movimientos manuales
ADMIN puede anular desde la ficha el último PURCHASE, OUT o COUNT manual del día Colombia, dentro de la sesión abierta, sin saldo negativo resultante, sin valoración posterior ni dependencias. Excluye ventas, reintegros, activación y lotes. POST trace action VOID requiere confirmación y motivo. Transacción bloquea referencia, compra y sesión de Caja; conserva original con voidedAt y crea MANUAL_REVERSAL enlazada por reversalOfId, restaura saldo y costo anterior usando el mismo motor (productionRestoreCost es el campo de restauración exacta también para anulación manual). Compra original permanece para historial; se excluye de totales activos y pendientes, se bloquea PAY. Si la salida vinculada es INVENTORY_PURCHASE y del día/sesión vigente, se desvincula y elimina únicamente ese gasto con auditoría before; si es MANUAL histórico, solo se desvincula y conserva el gasto. No constituye devolución física. Se conserva información de pago anterior y auditoría de original/reversión/valoración. Migración aditiva 20261203010000_inventory_movement_void; verificar CI, cierre concurrente, reintentos, permisos, compras crédito/contado/históricas y costo antes de desplegar. No se ejecutan anulaciones en producción por el despliegue.

### Ajuste visual del panel financiero de Existencias
Se mantiene InventoryFinancialSummary como componente único y solo visible en Existencias. Capital en inventario en tarjeta oscura con cifra protagonista, estado corto (Valor parcial/Valor conocido/Sin valoración), categorías con iconos, importes y participación porcentual del capital conocido; se conservan avisos de costos pendientes y saldos negativos. Los cuatro indicadores inferiores usan tarjetas compactas: Cobertura, Sin valorar, Reposición mínima y Agotados. Reposición parcial sigue identificada; las explicaciones extensas pasan a ayudas contextuales. Se reutilizan roles alento-ui-hero-title, alento-ui-metric y tipografía operativa. Se conservan filtros, actualización, estados de carga/error, formato COP, cálculos y API. No se cambian datos, movimientos, permisos, inventario ni Caja; sin migraciones nuevas. Verificar Quality CI y responsive antes de desplegar.

### Reclasificación de insumos con historial
EDIT separa categoría y unidad. GET devuelve categoryOptions calculadas con la misma política usada por el servidor bajo los bloqueos existentes de recetas, bebidas e insumo. Una referencia ordinaria con historial puede reclasificarse entre categorías compatibles; referencias vinculadas a bebidas o resultados de producción quedan protegidas. Entrar/salir de Bebidas o Preparaciones requiere referencia sin saldo, historial ni vínculo; insumos de producción solo admiten categorías de materia prima compatibles y especialidades solo ingredientes culinarios. Las recetas comerciales vinculadas conservan ID, cantidades, unidad, condición, modo y confirmación: se actualiza únicamente la etapa derivada de la categoría para esa referencia y se incrementa la revisión para proteger ediciones concurrentes. Cada ajuste de receta y categoría tiene auditoría antes/después dentro de la misma transacción. No se cambian compras, saldos, costos, Caja ni movimientos históricos. El editor habilita las categorías compatibles de forma independiente, muestra origen/destino y mantiene el aviso breve de unidad protegida. La recarga existente actualiza el resumen financiero. Sin migraciones ni cambios en descuentos. Validar CI, reclasificación Suministros→Empaques, restricciones y estados de recetas antes de desplegar.

### Tarjetas de Bordes por tamaño
Recetas y costos > Bordes reutiliza la grilla de Especialidades, con hasta cinco tarjetas por fila en escritorio y adaptación responsive. Conserva el orden sortOrder del catálogo y el filtro vigente de bordes activos con precio para el tamaño seleccionado, sin duplicar catálogo. Cada tarjeta muestra estado real de la receta (Pendiente, Borrador, Por revisar o Configurada), selección roja, icono de borde y progreso por tamaño. Se elimina únicamente el desplegable de Bordes; Adicionales conserva su selector. El editor mantiene cantidades, guardado, cálculo, revisión de condiciones y protección de cambios sin guardar. La sección Insumos del borde tiene estado vacío explícito; el borde tradicional puede confirmarse sin insumos si no requiere consumo adicional, conforme a la validación existente. Sin cambios de API, datos, reglas de consumo ni migraciones. Se conservan los selectores de tamaño originales; iconos vectoriales sin fotografías inventadas. Validar CI y responsive antes de EasyPanel.

### Memoria de navegación y filtros de Inventario
Las preferencias de presentación se conservan en el navegador (`alento:inventory:preferences:v1:*`) mediante `useInventoryPreference` y validación en `inventoryPreferences`. Un tamaño compartido entre Bases, Especialidades, Bordes y Adicionales; producto seleccionado independiente por sección (incluye Acompañantes), última sección de Recetas y costos, categoría y búsqueda de Existencias. Guardar, recargar y volver al módulo no reinicia preferencias. Si una referencia ya no está disponible, se muestra la primera opción válida sin sobrescribir la preferencia original; Bordes avisa de la sustitución temporal. El formulario Nuevo insumo preselecciona la categoría filtrada, pero permite modificarla; editar conserva la categoría del insumo. Guardar no limpia categoría ni búsqueda. Los filtros se combinan incluso al seleccionar una tarjeta financiera. Se mantiene la pantalla principal de Inventario en Existencias al entrar; dentro de Recetas se recupera la última sección. Cocina no restaura pestañas administrativas. Se protege el borrador al cambiar sección/tamaño/producto o salir de Recetas, y se bloquean cambios de navegación durante guardado/cálculo. Solo se guardan IDs, categoría, búsqueda y pestaña, nunca cantidades o recetas. Almacenamiento bloqueado utiliza memoria temporal. No se modifican API, base de datos, costos, Caja ni reglas de inventario. Estándar UX: mantener filtros y selección tras mutaciones y recargas, validar contra catálogo vigente y conservar protección de cambios no guardados. Validar Quality CI y probar navegación real antes de EasyPanel.

### Inventario — saldo inicial desde Ingreso (2026-12-03)
ADMIN puede seleccionar Compra, Saldo inicial o Ajuste desde Ingreso. Saldo inicial añade exclusivamente cantidad anterior no contabilizada y costo unitario acreditado; no crea compra, pago, gasto ni cuenta por pagar. Ajuste reutiliza COUNT. INITIAL es un movimiento propio, auditado, idempotente y bloqueado por referencia, verifica saldo/unidad esperados; costo de entrada con ocho decimales y promedio ponderado en el motor existente. Si el saldo anterior tiene costo desconocido, la valoración permanece pendiente. Preparaciones conservan ingreso por lote. Historial y ficha distinguen INITIAL; anulación sujeta a restricciones manuales existentes. Migración aditiva 20261203020000_inventory_initial_stock; validar Quality CI, migración, permisos, reintentos, Caja cerrada, compras previas y responsive antes de desplegar manualmente. Carga masiva queda para etapa posterior.

### Inventario — piloto comercial de bases y acompañantes (2026-12-03)
ADMIN configura referencias individuales desde Existencias > Descuento automático por ventas. Seleccionar solo masas, cajas, láminas, queso, salsa, Muu, arequipe y Porta Pizza aprobados; no hay selección automática por nombre. Solo recetas BASE/SIDE confirmadas, vigentes, condiciones ALL y unidades válidas; variantes SIDE activas excluidas. Especialidades, bordes y adicionales no participan; bebidas conservan lógica. Indicador por referencia activo si pertenece a una receta elegible seleccionada o bebida activa; si receta deja de ser elegible se muestra por revisar. Configuración sin cambios de saldo; nuevas referencias inician desactivadas. Nuevos pedidos POS/WEB capturan mapa por ID de tamaño/producto y cantidades en milésimas, con líneas de combos y mitades/personalizadas sin duplicar sabores. InventoryOrderTracking conserva mapping/applied de bebidas y añade commercialMapping/commercialApplied opcionales; pedidos históricos sin mapa comercial no se importan. Comparte motor, bloqueo de pedido/referencias, transacción, auditoría SALE/SALE_RETURN y permite saldo negativo sin bloquear ventas. Ediciones antes de preparar ajustan diferencia; desde PREPARING preservan consumos previos y descuentan aumentos, cancelaciones comerciales no reintegran automáticamente desde PREPARING por incertidumbre física (conciliar con conteo si se confirma devolución); bebidas conservan reglas previas. Pausa/configuración afecta pedidos nuevos, anteriores mantienen snapshot. Migración aditiva 20261203030000_inventory_commercial_pilot, sin activación en migración. Validar Quality CI, pruebas PostgreSQL reales, POS/WEB/combos, cantidades decimales, cancelaciones, ediciones, concurrencia, permisos, Caja sin cambios y visual; conciliar existencias disponibles antes de activar en producción.

### Correctivo de compilación del piloto comercial (2026-12-03)
El build de 2eb2859 falló en inventoryBeverage.ts:24: Object.entries de Prisma.JsonObject permite valores JsonValue | undefined. quantities acepta ese tipo y conserva el rechazo explícito de valores ausentes, no objetos, arreglos y cantidades inválidas. Sin cambios de comportamiento, migración, recetas, stock, bebidas ni Caja. Verificar Quality CI del correctivo antes de desplegar en EasyPanel.

### Tarjetas compactas de existencias (2026-12-03)
InventoryStockCard conserva el componente único, colores de categoría y estado, cantidad disponible, mínimo, costo unitario y valor de inventario. Categoría y automatización comparten una fila flexible; descuento activo abreviado con icono, sin confundir automatización y disponibilidad. Se elimina la flecha superior derecha; la tarjeta sigue abriendo la ficha mediante su botón accesible de superficie completa, y editar/ingreso/producción/salida conservan acciones independientes. Métricas en dos columnas flexibles, sin truncar nombres ni cantidades; saldo negativo visible en rojo. Se mantienen grilla responsive, filtros, estados y permisos. Solo presentación; sin cambios de API, datos, migraciones o descuentos. Validar Quality CI y revisar navegador en escritorio y móvil antes del despliegue.

### Formato numérico operativo de inventario (2026-12-03)
`inventoryPresentation.ts` centraliza la presentación es-CO: cantidades desde una unidad y valores COP redondeados al entero más cercano, cantidades no nulas inferiores a uno conservan hasta tres decimales y costos unitarios menores a un peso conservan precisión para no aparentar cero; importes totales no nulos inferiores a un peso se muestran como inferiores a uno. Porcentajes conservan formato previo. Existencias, resumen financiero, historial, ficha, recetas, lotes, selectores, bebidas y resúmenes de movimientos comparten el formato. Campos editables, cálculos, persistencia, cantidades de confirmación y detalle exacto de gramajes de masa conservan precisión. doughPresentation reexporta el formato compartido por compatibilidad. Sin cambios de API, migración, compras, Caja o descuento automático. Pruebas unitarias de formato y validación Quality CI y revisión visual pendientes antes de EasyPanel.

### Producción con existencias negativas (2026-12-03)
PREVIEW y POST de producción (DOUGH, ADN, SAUCE) permiten consumir insumos desde cualquier saldo y registrar resultados sobre saldos negativos, sin quitar validaciones de receta, unidades, rendimiento, permisos, revisión de huella, bloqueo transaccional ni idempotencia. El faltante se advierte en la revisión con saldo final por referencia, no bloquea el lote físicamente elaborado. Si un insumo no cubre el consumo, su costo de lote queda desconocido aun si parte del saldo tenía promedio; se conserva aceptación explícita de valoración pendiente. No se inventan costos ni compras ni gastos de Caja. Los ingresos de producción compensan saldos negativos según motor existente; los movimientos históricos no se reescriben. Se conserva la reversión restringida. Sin migraciones. Validar Quality CI y pruebas de lotes con saldo cero/negativo, recuperación parcial/total, costos pendientes, reintentos, permisos y concurrencia antes de EasyPanel.

### Costo unitario de referencia independiente del saldo (2026-12-03)
Las tarjetas de existencias y ficha muestran el promedio vigente si existe; en su ausencia muestran el último costo de adquisición acreditado (compra no anulada, saldo inicial con costo o producción valorada no revertida), con etiqueta de último costo; si no existe, usan la base administrativa disponible. La referencia se calcula por cantidad recibida, independientemente del saldo y del rango de fechas de la ficha. No reemplaza el promedio contable, no altera valoración de saldos negativos, costos de lotes, reposición, Caja ni datos históricos. Lectura agrupada por referencias en Existencias; consultas históricas de valoración no consultan costos futuros. Sin migraciones. Verificar CI y casos de saldo positivo, cero, negativo, compras anuladas y producción revertida antes de desplegar.

### Costos automáticos de recetas y próximos lotes (2026-12-04)
Las recetas comerciales confirmadas consultan ESTIMATE al abrir, cambiar referencia/tamaño o recargar después de guardar, sin mutar recetas ni inventario. El cálculo manual pasa a Actualizar costo; borradores editados requieren actualización explícita, respuestas obsoletas se descartan y errores de lectura no bloquean navegación. El servidor usa promedio vigente o costo de referencia acreditado si falta promedio; si faltan costos reales mantiene pendiente. Próximos lotes DOUGH/ADN/SAUCE calculan costo con la misma preferencia aunque falten existencias, preservan costo unitario utilizado en snapshot inputUnitCost y averageCost anterior para reversión; si no existe costo acreditado mantienen confirmación de costo pendiente. No recalcular lotes históricos ni sobreescribir valoración manual actual de masas. No cambia cantidad, descuentos, Caja ni precios de venta. Sin migraciones. Validar CI, costos al abrir/guardar bases, especialidades heredadas, navegación, compras nuevas y lote con stock cero y costo conocido o desconocido.

### Desglose de costos siempre visible (2026-12-04)
RecipeEditor muestra permanentemente las filas de insumos y costos en bases, especialidades, bordes, acompañantes y adicionales; elimina el encabezado desplegable Detalle de costos. Conserva cantidades, etapas, importes, total, formato y cálculo automático existentes. Solo presentación; sin cambios de API, persistencia, permisos o migraciones. Validar Quality CI y revisión visual tras despliegue.

### Costos operativos informativos en Caja (2026-12-05)
Caja > Resumen incorpora consumo de inventario, nómina bruta y margen parcial con porcentajes sobre ventas; modales de referencias/cantidades/gráfico y colaboradores/turnos/pagado/pendiente. GET summary opt-in operatingCosts=1 (ADMIN/CASHIER), preserva contratos y cálculos de efectivo, usa exactamente IDs de ventas por fecha de servicio y movimientos SALE/SALE_RETURN netos por pedido/referencia. Excluye cancelados, borradores, pedidos eliminados, producción interna y compras; consumos físicos de pedidos cancelados no se atribuyen a ventas. Sin snapshots de costo de venta existentes: todos los importes son estimaciones al promedio/último costo acreditado actual, pueden cambiar retrospectivamente y se señalan explícitamente; no inventar costos, mostrar pendientes y pedidos sin movimientos, no afirmar cobertura completa mientras falten recetas. Nómina usa turnos del período ya consultados, bruto sin importar estado de pago ni deducciones. Porcentaje sin ventas no disponible. Lectura de inventario aislada, fallo no bloquea efectivo; sin cambios a saldos, pagos, apertura/cierre, gastos, API de mutación o migraciones. Validar CI, integración PostgreSQL, cancelaciones/reintegros, programados, permisos, rangos y responsive. Captura histórica de costo de venta queda pendiente.

### Presentación de costos operativos en Caja (2026-12-05)
CashOperatingCosts usa encabezado de sección, tarjetas hermanas de inventario y nómina en paralelo en escritorio amplio y apiladas en pantallas menores, con métricas alineadas, accesos a modales y barras acotadas a 100% sin ocultar porcentajes reales superiores. Resumen operacional claro, fondo suave, divisores y margen parcial destacado con semántica rojo/verde y porcentaje separado. Conserva advertencia de costeo parcial, filtros, modales y cifras; no modifica tarjetas de flujo de efectivo, API, persistencia, permisos, ni fórmulas. Validar CI y visual responsive antes de desplegar.

### Gastos fijos prorrateados en Caja (2026-12-05)
Se retira el encabezado de costos operativos y se incorpora tercera tarjeta azul, detalle inferior y modal de gastos fijos. Fuente única `fixedOperatingCosts.ts`: arriendo 36666, amasadora 19571, procesadora 16714, agua 2333, gas 4333, internet 2333, luz 16666 COP/día. Total 98616; días calendario inclusivos del rango de resumen, incluso sin ventas. Importes mensuales de referencia no son base del prorrateo. Margen parcial = ventas - inventario estimado - nómina bruta - fijos prorrateados; si falta valoración, margen pendiente. Porcentaje sin ventas no disponible. Presupuesto fijo aprobado en código, no editable todavía; aplica al rango consultado sin versionado histórico. No sumar salidas reales de Caja al indicador ni generar pagos, migraciones o mutaciones. Pruebas de rango y total añadidas; validar CI y responsive antes de desplegar.

### Compactación de tarjetas operativas de Caja (2026-12-05)
Tres tarjetas hermanas con encabezados compactos, botón uniforme Ver detalle con nombre accesible, sin fecha redundante en Consumo de inventario (se conserva en el modal y filtro general). Importes con escala alento-ui-title y sin salto entre símbolo y cifra; barras se reubican en segunda fila cuando falta ancho. Resumen y detalle fijo reducen espacios. Solo presentación, sin cambios de fórmulas, períodos, movimientos, API o persistencia. Validar CI y revisar anchos de escritorio/tableta/móvil.

### Inventario adquirido y reinversión informativa (2026-12-05)
Caja > Resumen incorpora cuarta tarjeta verde y resumen de reinversión, con modal por compra, cantidad, proveedor, categoría, valor y estado. `inventoryAcquisitionReport.ts` consulta InventoryPurchase no anuladas por receivedAt en el rango calendario Colombia; paidAt determina estado actual de las compras recibidas, y una consulta independiente suma compras pagadas durante el rango incluso si se recibieron antes. Estos últimos importes son pagos registrados de compras, no un nuevo cálculo del efectivo por sesión. Excluye saldos iniciales, producción, conteos y compras anuladas; no confunde valor adquirido con costo consumido. No se resta adquirido del margen ni se generan salidas; Caja conserva sus fuentes y cálculos. API opt-in existente, fallo de consulta aislado, sin migraciones. Pruebas de agregación y fechas añadidas; validar CI, permisos, compras históricas y responsive. El estado de pago actual puede cambiar al consultar períodos anteriores.

### Simplificación del resumen de Caja (2026-12-05)
Se retiran únicamente los bloques inferiores redundantes Reinversión del período y Detalle de gastos fijos. Permanecen las cuatro tarjetas informativas y el resumen operacional; los respectivos botones Ver detalle conservan los modales completos de compras, pagos y gastos fijos. Sin cambios en API, cálculos, períodos, permisos, movimientos de Caja o persistencia. Validar Quality CI y revisión visual después de desplegar.

### Ingredientes adicionales sobre la base (2026-12-05)
Especialidades permiten seleccionar ingredientes y preparaciones culinarias presentes en la base (por ejemplo mozzarella o salsa) en modo ADD exclusivamente; la cantidad registrada es adicional, no el total. Se conserva protección de masas, empaques, suministros, referencias no elegibles y duplicados dentro de cada receta. El estimador fusiona cantidades para el detalle total, y atribuye subtotales de base y sabor por sus cantidades de origen, no por identificador compartido. El editor identifica cantidades adicionales. No modifica recetas guardadas ni activa descuento de especialidades, bordes o adicionales; la política comercial de ventas vigente permanece intacta. Sin migraciones. Se actualizan pruebas de selección, suma y protección; validar CI y editor antes del despliegue.

### Activación gradual de especialidades (2026-12-05)
Fiesta Pepperoni y Chicharrona autorizadas por coincidencia exacta normalizada con producto activo único del catálogo; solo recetas FLAVOR confirmadas de tamaños activos con base confirmada y masas vinculadas. Se descuentan sus ingredientes adicionales válidos sin exigir autoCommercial por referencia; la selección manual existente sigue limitada a bases y acompañantes. La ficha de existencias utiliza el mapa activo y refleja referencias de especialidades. Pizzas enteras y mitades (0.5), combos con flavor/flavors, base una vez, cantidades en milésimas; personalizadas conservan base solamente. Se congela el mapa por pedido nuevo y se reutiliza conciliación, movimientos SALE/SALE_RETURN, negativos y auditoría; sin migraciones ni cambios históricos. Otras especialidades, bordes y adicionales siguen pendientes. La lista autorizada vive en código; para nuevas activaciones actualizarla tras aprobación. Validar Quality CI, recetas reales y prueba de ventas nuevas en producción tras despliegue.

### Activación de Hawaiana Clásica (2026-12-05)
Se añade Hawaiana Clásica a enabledFlavorNames junto a Fiesta Pepperoni y Chicharrona; coincidencia exacta normalizada con producto activo único. Reutiliza el motor vigente: recetas confirmadas por tamaño, 100% de ingredientes propios en pizza completa, 50% en mitad, base una vez, combos y captura por pedido nuevo. Sin cambios en fórmulas, movimientos históricos, precios ni migraciones. Hawaiana Chick y demás especialidades permanecen fuera de la lista. Validar CI y recetas reales tras despliegue.

### Verificación de mitades con una especialidad habilitada (2026-12-05)
Se añade regresión explícita para pizza grande mitad Hawaiana Clásica y mitad no autorizada, en ambos órdenes y combo: base una vez, jamón/piña al 50%, sin consumo de la mitad pendiente. El cálculo proporcional existente no se altera. La resolución del catálogo tolera diferencias de tildes, espacios y mayúsculas, con coincidencia completa única; no activa Hawaiana Chick ni otras variantes. Se actualiza la prueba de valoración agrupada al contrato de costo de referencia, incluyendo stock cero y negativo y paridad con ficha individual. No se alteran movimientos ni mapas congelados históricos. La causa específica del pedido reportado requiere verificar versión desplegada, receta grande confirmada y mapa del pedido en producción. Sin migraciones.

### Trazabilidad y revisión integral de especialidades (2026-12-05)
El catálogo de especialidades usa el mismo filtro de categoría pizzas que el editor de recetas (producto activo PIZZA_SINGLE; no exige adicionalmente categoría activa), manteniendo la lista autorizada y coincidencia única. La ficha individual consulta el mapa comercial activo compartido y muestra Descuento activo en referencias no bebidas cuando corresponde. Se añade prueba integrada con catálogo simulado, dos líneas (Fiesta Pepperoni y Pizza 2 Sabores), mitad Hawaiana autorizada, mitad pendiente y deltas idempotentes. No se modifican mapas ni movimientos históricos. El caso POS-1184 fue creado a las 17:19 según captura, antes del reporte de activación Hawaiana; verificar snapshot y despliegue antes de cualquier ajuste histórico. No se tiene acceso a datos productivos. Sin migraciones.

### Simplificación de indicadores de Caja (2026-12-05)
Por aprobación del usuario se retira la tarjeta Inventario adquirido y su modal de Caja > Resumen. Se distribuyen las tres tarjetas restantes (consumo, nómina y gastos fijos) en columnas iguales en escritorio y apiladas en pantallas menores. Se conserva el resumen operacional, sus fórmulas y los modales restantes. La API y el reporte de adquisiciones se conservan por compatibilidad; compras y pagos siguen disponibles en Inventario y Caja > Salidas. No se alteran registros, movimientos ni descuentos de inventario. La conciliación retroactiva de especialidades sigue pendiente, fuera de este cambio visual.

### Descuentos de nómina sin restricción mensual (2026-12-07)
Caja > Salidas > Pagar turnos pendientes muestra préstamos con saldo del trabajador desde su selección, sin exigir coincidencia entre payrollMonth y meses de turnos. La API GET excluye pagados; POST valida pertenencia, saldo vigente, importe positivo y límite del bruto, sin filtro mensual. El mes original permanece en los registros y comprobantes. Se conserva selección manual, abonos parciales, salida neta, transacción, auditoría, bloqueo de Caja y reversión existente. Sin migraciones ni mutación de datos históricos. Pruebas de política añadidas; CI y validación funcional en producción pendientes. Conciliación histórica de especialidades sigue fuera de alcance.

### Piloto n8n directo a Meta — Pedido recibido (2026-12-07)
Solo order.created (POS, web y reenvío autorizado) puede usar n8n; por defecto continúa notifier/Chatwoot. Variables de alento-app: N8N_ORDER_CREATED_ENABLED=true, N8N_ORDER_CREATED_WEBHOOK_URL (URL de producción /webhook/), N8N_WEBHOOK_SECRET (mínimo 32 caracteres, Header Auth x-alento-n8n-secret en n8n). Configurar y probar flujo antes de activar; no fallback automático ante errores/timeouts para evitar duplicación. Reutiliza activación, plantilla, imagen administrada, token de seguimiento y fecha real de creación. Payload JSON: event,eventId,orderId,orderCode,customerName,phone (+indicativo),phoneDigits,createdAt,dateBogota,total,fulfillmentType,templateName,language,category,imageUrl,trackingUrl,trackingPath,trackingToken,manualResend. Contrato histórico del piloto, sustituido por la confirmación de n8n {ok:true} con messageId opcional; no equivale a entrega. eventId estable para automatización, distinto por reenvío manual intencional; deduplicación persistente y estados de entrega aún no implementados, no activar reintentos automáticos a ciegas. Reenvío directo no busca conversación Chatwoot, mantiene permisos y cliente asociado de la ruta existente. Otros eventos, polling de reseñas y notifier intactos. No se cambia UI ni DB. Reversión: desactivar flag tras revisar envíos en curso. No se han configurado variables ni enviado mensajes reales. Pruebas añadidas, CI pendiente.

### Automatizaciones WhatsApp n8n exclusivas — 2026-12-08
Rama feat/n8n-whatsapp-automations. Siete webhooks por configuración AppSetting existente; los registros legacy conservan imágenes pero requieren guardar URL y activar explícitamente tras despliegue. Sin fallback Chatwoot. N8N_WEBHOOK_SECRET (mínimo 32), opcional N8N_ALLOWED_ORIGIN (por defecto https://app-alento-n8n.ofjkyi.easypanel.host); HTTPS /webhook/ sin redirecciones. Variables piloto N8N_ORDER_CREATED_ENABLED y N8N_ORDER_CREATED_WEBHOOK_URL quedan obsoletas. n8n administra nombres, idioma, botones y variables. Prueba ADMIN con teléfono autorizado, datos ficticios, enlaces deliberadamente inválidos; aceptación no equivale a entrega. Registro persistente AppSetting por evento y último intento; sin reintentos ambiguos, conservar imágenes anteriores para entregas tardías. Google review: 60 minutos, primera compra, estado COMPLETED, cola existente sin restablecer trabajos, sin reintentos ambiguos. El programador interno de Alentó consulta la cola cada minuto; no necesita Schedule Trigger de n8n ni endpoint externo. La propuesta inicial de bloqueo interno queda revocada: Alentó solo dispara webhooks y la gestión del envío reside en n8n; Push no interviene. No se cambian campañas o Push, ni infraestructura ni pedidos reales. Pendientes aprobación V3, pruebas integrales de siete plantillas, CI y revisión de PR. No fusionar ni desplegar sin autorización.

### Contrato vigente: automatizaciones por eventos n8n — 2026-12-08
Esta sección sustituye los pilotos y propuestas anteriores de automatizaciones por Chatwoot/notifier. Alentó App emite eventos HTTP POST autenticados a n8n; n8n administra las plantillas, su versión, idioma, parámetros, botones y la comunicación con WhatsApp/Meta. No se consulta consentimiento comercial interno, categoría de plantilla, conversación ni contacto Chatwoot al disparar un webhook. Las reglas aplicables al envío de mensajes se gestionan en el proveedor externo; no se mezclan con permisos de Push PWA. Cambiar V2 por V3 en n8n no requiere código, despliegue ni cambiar nombres en Alentó. El transporte no depende de un wamid: espera HTTP 2xx con JSON {ok:true}; messageId es opcional, informativo. Confirmación de webhook no equivale a entrega. Sin proveedor alternativo ni reintentos ciegos.
 
| Evento | Ruta de producción (sugerida, editable por ADMIN) | Destinatario / regla |
|---|---|---|
| order.created | /webhook/alento-nuevo-pedido | Cliente; POS y web |
| order.status.READY | /webhook/alento-pedido-listo | Cliente; recoger/local |
| order.driver_assigned | /webhook/alento-orden-asignada | Repartidor; asignación desde administración y autoasignación ganadora |
| order.status.OUT_FOR_DELIVERY | /webhook/alento-pedido-en-camino | Cliente; domicilio |
| order.status.ARRIVED | /webhook/alento-pedido-ha-llegado | Cliente; domicilio |
| order.status.COMPLETED | /webhook/alento-pedido-finalizado | Cliente; todas las modalidades al cierre |
| order.review | /webhook/alento-resena-google | Cliente; primera compra finalizada, a partir de 60 min |
 
Los eventos incluyen event, eventId, orderId, orderCode, phone, phoneDigits, fecha, modalidad, total y los datos necesarios de nombre, imagen administrada y ruta firmada de cliente/repartidor. Estados incluyen status/previousStatus. No enviar credenciales Meta. READY domicilio y DELIVERED no generan eventos adicionales en el alcance de siete flujos; COMPLETED es el cierre. La deduplicación persistente conserva aceptación/incierto, y el fallo no invalida el cambio operativo. No se regeneran reseñas ya programadas por un segundo cierre. El botón de prueba usa datos ficticios, teléfono propio/autorizado y enlaces deliberadamente no válidos, sin crear pedido.
 
Configuración: /notificaciones > Automatizaciones WhatsApp, ADMIN, URL HTTPS del origen n8n autorizado, imagen si aplica, activar/desactivar, probar y ver último intento. El cambio de proveedor conserva imágenes y requiere guardar URL/activar explícitamente por evento; no activa producción automáticamente. El estado de publicación de n8n es independiente del switch Alentó. N8N_WEBHOOK_SECRET se mantiene únicamente en servidor; N8N_ALLOWED_ORIGIN opcional. Las variables piloto N8N_ORDER_CREATED_* y CHATWOOT_DASHBOARD_KEY/NOTIFIER_WEBHOOK_URL ya no se usan en la aplicación para automatizaciones. Se retiraron la página, API, componente y helper de Chatwoot; el código y servicio legacy services/notifier no se eliminan todavía (retiro separado después del corte). El servidor Node de Alentó ejecuta la cola de reseñas cada minuto; se retiró el endpoint externo y no se configura ningún disparador periódico en n8n. Revisa jobs históricos pendientes, prueba 60 min y evita ejecución doble. No eliminar el servicio ni cambiar EasyPanel hasta validar el reemplazo. Los webhooks independientes de OTP de clientes y Google Contacts no son parte de estas siete plantillas; Push PWA y campañas en borrador conservan su comportamiento.
 
PR #23, rama feat/n8n-whatsapp-automations, cambios funcionales 7c03bc6 y c9798a9 (base ab8a1a0; primer commit e10c3fa, Quality CI #458 aprobado antes de estos cambios). Pruebas añadidas con mocks de los siete eventos, estados/modalidades, datos de repartidor, reseña, inactividad y fallo; nueva CI pendiente de verificar. Validar los flujos reales y V3 exclusivamente en n8n antes de activar; no se han realizado envíos reales, fusiones, despliegues ni cambios de infraestructura desde esta rama.

### Reseñas: programador interno de Alentó — 2026-12-08
Corrección PR #23 (commit f0e154f): Quality CI #461 aprobó Prisma, migraciones, lint y TypeScript; falló una prueba por simulación de observabilidad restaurada a undefined, se corrigió reconfigurando el mock en beforeEach sin eliminar pruebas. El cierre COMPLETED de una primera compra válida crea un NotificationJob único con runAt = updatedAt del cierre + 60 minutos. El servidor Node de Alentó inicia reviewScheduler desde instrumentation.register en producción (no durante build ni desarrollo), consulta cada minuto la cola PostgreSQL y llama directamente al webhook de reseñas cuando vence. No depende de tráfico de usuarios, del servicio notifier ni de un Schedule Trigger/Wait en n8n. Una sola ejecución local simultánea; reclamo atómico en PostgreSQL entre réplicas; los registros sobreviven a reinicios. Se revalida pedido finalizado, primera compra, teléfono y automatización activa; si el cliente ya tiene otra compra se omite. No se reintenta un resultado incierto. Se preservan los trabajos pendientes mientras no exista URL configurada o secreto n8n; una vez configurada la URL, el switch desactivado omite los trabajos vencidos. Revisar trabajos históricos antes de activar: no se crea retroactivamente una cola de pedidos anteriores. El endpoint externo /api/internal/notification-jobs/run se retira; no crear un octavo flujo n8n. El antiguo servicio notifier ya no puede iniciar el procesador por HTTP; su eliminación física se hará por separado con autorización. Se mantiene Push PWA, OTP y demás integraciones independientes. Requiere servidor Node persistente (actual next start de EasyPanel), N8N_WEBHOOK_SECRET existente y webhook de reseña guardado. Pruebas unitarias nuevas: vencimiento, reclamo único, compra recurrente, pedido no finalizado, desactivación, fallo y ciclo sin configuración. Verificar CI nueva y prueba real de primera compra después de 60 minutos con servicio desplegado; sin pruebas productivas, fusión ni despliegue realizados.

### Panel compacto de automatizaciones WhatsApp — 2026-12-08
Rediseño aprobado de /notificaciones (solo pestaña Automatizaciones WhatsApp y encabezado/navegación compartidos). Lista compacta de siete eventos a ancho disponible, métricas derivadas de los estados persistidos, iconos, ruta de webhook, último resultado y fecha local; no confundir confirmación de n8n con entrega de WhatsApp. Interruptores con confirmación y misma API PATCH por evento; cuando faltan datos se abre la configuración sin activar. Modal centrado responsive con encabezado y pie fijos, scroll interno, foco nativo, advertencia de cambios sin guardar, copia de URL, imagen sin recorte y prueba con número autorizado. La carga de imagen conserva su guardado inmediato y desactivación existente, advertidos antes de confirmar; la prueba requiere URL guardada e imagen cuando aplica y funciona en estado inactivo. No se modifican APIs, Prisma, estados existentes, n8n, tiempos de reseña, Push PWA ni componentes de campañas. Pruebas unitarias de conteos, estado, validación de controles y URL histórica; Quality CI y comprobación visual real pendientes. Base main fef2987 (PR #23, Quality CI #464 aprobado); despliegue de esa base reportado por usuario mediante pruebas. Rama ui/whatsapp-automation-dashboard; no fusionar/desplegar sin autorización. Sin nuevas variables ni migraciones.

### Encabezado unificado de automatizaciones WhatsApp
Ajuste visual aprobado sobre main 21a90ee (PR #24 fusionado; Quality CI #466 aprobado; usuario verificó la visual en producción mediante captura). Se reemplazan las tres tarjetas métricas y el encabezado independiente por una tarjeta única: título, proveedor n8n, iconos de total/activas/inactivas y barra accesible del porcentaje habilitado, calculado a partir de la configuración real. En móvil se apilan los iconos de indicadores; no se muestran cifras falsas durante carga/error ni porcentaje sin automatizaciones. Encabezado de columnas oscuro, solo escritorio, sin modificar las tarjetas de eventos ni el modal. No cambia ninguna API, configuración, imagen, activación, evento, programación de reseñas, n8n, Push o campañas. Se añade prueba unitaria de porcentaje completo, parcial, cero y conjunto vacío. Rama ui/notification-summary-header, CI y comprobación visual real pendientes al registrar el cambio; sin fusión ni despliegue. Sin cambios de infraestructura, variables ni migraciones.

### Retirada del microservicio legacy Notifier — 2026-12-08

Autorización explícita del responsable después de propuesta técnica antes/después. Base main 3b3b9c1332626beb48ff78bce82790e813e11152, Quality CI #468 aprobado para la base; responsable reporta retirada de variables legacy de alento-app, sin acceso directo a EasyPanel. Alcance: eliminar los tres archivos services/notifier, retirar health remoto y variable CI antigua, conservar contrato de Salud (claves históricas), mostrar WhatsApp/n8n como Configurado por validación local; conservar src/lib/notifier.ts y pruebas, n8nDispatch, reviewScheduler, NotificationJob, históricos, Push PWA, OTP Make, Google Contacts, campañas y Chatwoot independiente. Sin migraciones, cambios de proveedor ni envíos reales. Pruebas añadidas: sin activas, secreto corto, origen/URL inválidos y configuración válida sin afirmar entrega. CI del cambio y despliegue pendientes de evidencia; no se ejecutó suite local. Búsqueda indexada sin resultados incluso para referencias conocidas; se inspeccionó árbol y rutas afectadas, no se certifican consumidores externos.

Corte manual: confirmar SHA desplegado y CI verde, respaldar configuración legacy en almacenamiento seguro, validar los siete flujos publicados y entrega WhatsApp autorizada (incluida reseña a los 60 minutos de primera compra válida), revisar trabajos pendientes y logs, OTP/contactos/Push, inventariar consumidores externos y autodespliegue. Detener notifier sin eliminar y observar un ciclo operativo de 24 h antes de eliminar servicio y dominio asociado, solo por responsable. Retirada del repositorio no detiene el contenedor existente; evitar redeploy del notifier desde main porque su ruta ya no existe. Reversión: revertir commit de retirada, redeploy manual de app desde revisión conocida si procede; para recuperar microservicio usar base 3b3b9c1332626beb48ff78bce82790e813e11152 y configuración respaldada tras revisar compatibilidad. No reintroducir fallback legacy ni reenviar eventos inciertos. No borrar datos ni credenciales de otras integraciones. Pendiente: CI del SHA publicado, validar en EasyPanel y registrar cierre con evidencia.

### Corrección de regresión: restaurar Dashboard App de Chatwoot — 2026-12-08

El responsable mostró 404 en el iframe App Alentó y confirmó uso activo de esta consulta. La migración anterior había eliminado rutas y mapa al confundir consulta con el envío legacy; Quality CI #469 verde no cubría esa regresión. El responsable aprobó recuperación limitada, confirmó nueva CHATWOOT_DASHBOARD_KEY en EasyPanel y pidió habilitar el endpoint. Base main 459e8aec71a97611af54d868877e4f8a530aeccc, CI #469 aprobado. Recuperación desde ab8a1a0: página src/app/integraciones/chatwoot/page.tsx, API src/app/api/integrations/chatwoot/customer/route.ts y componente src/components/ChatwootCustomerRouteMap.tsx. Conserva diseño original, contrato, autenticación por header con comparación segura y restricción de origen; exige también ventana padre en postMessage. Reutiliza helpers de tarifa y segmento comercial actuales, conservando códigos de respuesta; evita interpretar coordenadas ausentes como cero. Consulta de lectura, sin migraciones ni envíos. .env.example documenta solo el nombre de la variable, sin secretos. Pruebas añadidas de 503, 401, 400 y 404 y ausencia de consulta sin autorización. No se restaura services/notifier ni src/lib/chatwoot.ts (envío); n8n, Push, OTP, Google Contacts y reseñas intactos.

Evidencia anterior: captura EasyPanel con despliegue de 459e8aec exitoso, cinco servicios alento-app, alento-db, n8n, n8n-db, n8n-runner y ausencia del notifier; validación funcional de las siete automatizaciones aún pendiente. CI de esta recuperación y despliegue manual pendientes de comprobar. No hay ejecución de pruebas local en esta sesión. Validar en Chatwoot real con nueva URL privada, conversación existente y cambio de conversación, mapa, Club, pedidos, errores sin clave y cliente inexistente; no enviar mensajes reales ni alterar datos. Reversión: revertir solo commit de restauración si falla, sin reinstalar notifier; el panel volvería a quedar sin ruta hasta corrección. La clave anterior quedó expuesta en el chat, el responsable informa renovación; no registrar valor. Mantener la Dashboard App como dependencia productiva, no eliminar sin autorización específica.

### Ficha de cliente Chatwoot compacta y contexto estructurado — 2026-12-08

Autorización del responsable después de propuesta visual: primero actualizar únicamente Chatwoot, dejando API específica del agente n8n/IA para siguiente etapa. Base main d43c1139b79d7641137d8b11b89f13846ce1d567, Quality CI #470 aprobado y captura del usuario muestra panel recuperado con cliente y mapa en producción. Objetivo: aprovechar ancho disponible, priorizar datos de atención, separar notas y pedidos activos de historial, preparar datos estructurados compatibles. No se cambia la clave ni el contrato de iframe, no se restaura notifier, no se modifica n8n, Make, Push, pedidos, precios persistidos ni Prisma.

Archivos: src/components/AppShell.tsx excluye exactamente /integraciones/chatwoot del menú interno y consulta de sesión staff; las demás rutas conservan su comportamiento. src/app/integraciones/chatwoot/page.tsx reemplaza layout anterior por ficha oscura responsive de ancho completo, métricas compactas, teléfono/dirección copiables, indicaciones y notas generales visibles incluso cuando están vacías, cobertura y tarifa vigentes con estado desconocido explícito, mapa desplegable, actualización manual, Club y pedidos detallados desplegables con notas de pedido/producto, pagos y totales. Se conserva origen autorizado y ventana padre; al cambiar conversación se invalida la respuesta anterior y se aborta solicitud en curso para evitar mostrar datos cruzados. No se introduce exportación de datos ni interfaz de IA en esta etapa.

API GET /api/integrations/chatwoot/customer (misma autenticación y campos previos) amplía respuesta aditivamente con schemaVersion 1.1, generatedAt, customer.phoneE164 solo cuando coincide la cuenta, dirección con id/isDefault, club (habilitación y reglas vigentes), activeOrders (hasta 20 más indicador de truncamiento), historyOrders (últimos 12 entregados/finalizados, separados de activos), historyLimit, estado/modalidad legibles, fechas de actualización/programación, precio unitario histórico y detalles estructurados de configuración por producto. orders previo conserva significado (últimos 12 no cancelados). Métricas comerciales conservan conteo de pedidos no cancelados, sin redefinir como compras pagadas; UI etiqueta alcance. Se reutilizan DELIVERY_FLOW, statusLabel, presentación de pedido, reglas de tarifa y segmentación existentes y normalización de Club. Estados activos siguen el flujo de consulta pública vigente: DRAFT, CONFIRMED, PREPARING, PREPARED, READY, OUT_FOR_DELIVERY, ARRIVED; DELIVERED y COMPLETED en historial. Estimaciones de ruta no son promesa de llegada. Sin migraciones ni nuevas variables. Prueba añadida a route.test.ts para respuesta autorizada, notas separadas, estados, historial y Club con dirección sin coordenadas; pruebas de 503/401/400/404 previas conservadas. Suite local y prueba visual en navegador no disponibles en esta sesión; CI del cambio pendiente al registrar.

Validar CI exacto, desplegar manualmente solo alento-app; comprobar iframe sin sidebar en escritorio y móvil, cliente existente y desconocido, cambio rápido de conversaciones, actualización, notas, copia, mapa desplegable, estados, historial, Club y cotización sin ubicación. No usar clientes reales en pruebas automatizadas. Reversión: revertir únicamente este commit y redeploy manual; contrato anterior sigue compatible. Pendiente de siguiente aprobación: extracción/centralización reutilizable para API privada del agente n8n con credencial separada, identidad de remitente confiable, límites, auditoría y minimización de datos; no habilitar agente hasta aprobación y pruebas.

### Tema claro de ficha Chatwoot — 2026-12-08

Propuesta visual de tema claro aprobada explícitamente por el responsable tras validar mediante captura la ficha compacta sin sidebar en producción. Base main af86cecc0f4e3f2a3edaf23ccb56869ea14ae2c3; Quality CI #471 aprobado. Alcance exclusivamente visual de src/app/integraciones/chatwoot/page.tsx: reutiliza variables globales --background, --surface, --surface-soft, --border, --foreground, --muted y --brand-red/-dark; tarjetas blancas, fondo gris cálido, notas e indicaciones ámbar, Club dorado, cobertura disponible y estados positivos verdes, cobertura desconocida ámbar y fuera de cobertura roja, foco visible rojo. Se conservan escala alento-ui, distribución responsive, acciones, textos, consulta, pedidos e historial, mapa existente y protección de cambio de conversación. No cambia AppShell, API 1.1, permisos, autenticación, n8n, variables, datos, Prisma, ni otros módulos. El tema oscuro previo queda sustituido únicamente en esta superficie.

Pruebas: revisión estática de sustitución de clases y alcance; no se dispone de ejecución local ni render del iframe real en esta sesión. Quality CI del nuevo SHA pendiente. Tras CI verde, desplegar manualmente solo alento-app y validar en Chatwoot escritorio y móvil: contraste y foco, Club activo/desactivado, notas vacías/con contenido, cobertura disponible/desconocida/fuera, estados de carga/error, historial plegable, mapa, copiar y actualizar. Reversión: revertir únicamente el commit visual, sin migraciones ni cambios de configuración. Siguiente etapa por aprobar: endpoint privado de contexto de cliente para agente n8n/IA.

### Ficha Chatwoot V3 — pedidos visibles y color semántico — 2026-12-08

Propuesta visual V3 aprobada explícitamente por el responsable, tras captura productiva del tema claro. Base main 2a502f48d2962ab8baa1a20058d845e8763c88a8; Quality CI #472 aprobado. El cambio se limita a src/app/integraciones/chatwoot/page.tsx y documentación: encabezado negro con acento rojo Alentó, superficies claras, iconografía y métricas con fondos suaves por significado (azul información, verde ventas/cobertura, ámbar Club/notas, violeta frecuencia). Los pedidos en curso y del historial pasan de details/summary a tarjetas article siempre visibles, sin flecha, conservando productos, cantidades, variantes, configuraciones históricas, notas, dirección, programación/actualización, subtotal, domicilio, descuento, puntos, métodos/estados de pago, recibido/cambio y total. Cabeceras de estado diferenciadas y rejilla adaptable de una, dos o tres columnas. Se conservan mapa y dirección completa de Google desplegables, copiar, actualizar, estados vacíos, protección de cambio de conversación y límites actuales de consulta. No se agregan campos ni se modifica API 1.1, autenticación, credenciales, datos, Prisma, n8n, AppShell, otros módulos ni variables globales.

Pruebas: revisión estática de alcance y render incondicional del detalle en ambos listados; no se dispone de ejecución local ni render del iframe real en esta sesión. Quality CI del nuevo SHA pendiente. Tras CI verde desplegar manualmente solo alento-app y verificar en Chatwoot escritorio/móvil, pedidos largos y configuraciones múltiples, notas, pagos mixtos, estados activos/finalizados, vacíos, contraste y mapa. Reversión: revertir exclusivamente el commit visual V3, sin migraciones ni configuración. Siguiente etapa por aprobar: endpoint privado de contexto de cliente para agente n8n/IA.

### Combos de dos ingredientes y precio fijo por tamaño — 2026-12-12

Solicitud y aprobación explícita del responsable después de propuesta visual: habilitar el Combo Navideño y futuras promociones equivalentes sin alterar el Inseparable. Base main e91b03340b42d6f0f26c59c676811ca1e339cb1c; Quality CI #473 aprobado para la base. Se habilita la capacidad, no se crea ni publica un producto en producción. El modo nuevo incluye una pizza completa, exactamente dos ingredientes distintos disponibles en el catálogo vigente de Arma Tu Pizza (MODIFIER activo, categoría ingredientes, subcategoría activa o sin asignar), un acompañante y una bebida de las opciones activas elegidas por administrador. No usa especialidades ni mitades. Precio final fijo en COP por tamaño, independiente del precio de ingredientes/acompañante/bebida; sin descuento adicional ni cupones de producto (como otros combos). El administrador selecciona IDs reales, no nombres simulados. Precios solicitados: Mediana 41900, Grande 56900, Extra 71900; palitos con queso o canelones; seleccionar exclusivamente presentaciones de bebida 1,5 L. No se cargó publicidad ni se modificaron tamaños: la documentación de catálogo/recetas indica 27/36/41 cm, la publicidad aportada dice 27/35/40; verificar tamaños reales antes de publicar anuncio.

Implementación aditiva: prisma/schema.prisma y migración 20261212000000_combo_ingredients agregan ComboPizzaRule.ingredientCount (default 0 conserva especialidades) y ComboPizzaSizeOption.fixedComboPrice nullable. No backfill ni eliminación de columnas. /api/menu-admin y /interno/menu extienden el constructor existente con selector de modalidad, precios por tamaño y resumen; en modo ingredientes la cantidad de pizza/antojo/bebida es uno. /api/catalog expone ingredientes disponibles dinámicamente y precios fijos del tamaño, sin cambiar el cálculo de combos de especialidades. PublicProductConfigurator y StructuredPosPageV2 (ruta interna activa) reutilizan comboConfiguration para seleccionar y construir la línea, conservan notas de cocina de web y edición POS, con tamaño e ingredientes visibles. orderLineNormalizer recalcula desde catálogo/DB y reutiliza buildComboConfiguration en el modo nuevo; rechaza precio/manipulación de datos, tamaños inválidos, ingredientes inactivos o duplicados, cantidades y grupos faltantes. OrderItem.configuration mantiene kind COMBO y schemaVersion 1, agrega ingredients y fixedComboPrice en el snapshot de pizza, sin inventar flavor; consumidores antiguos de flavor/flavors mantienen compatibilidad. orderPresentation y Cocina muestran ingredientes sin etiquetas de mitades. Inventario mantiene reglas de pizza personalizada: base una vez y componentes acompañante/bebida según mapas vigentes; no se habilitan recetas adicionales de los ingredientes ni cambios históricos. No se cambia Caja, pagos, n8n, autenticación, estados ni variables.

Pruebas añadidas en comboConfiguration.test.ts, orderLineNormalizer.test.ts, inventoryCommercialPolicy.test.ts: precios tres tamaños, distintas combinaciones, acompañantes, snapshot, especialidad histórica, manipulación de precio, ingredientes duplicados/incompletos/inactivos, grupos faltantes, base y acompañante sin receta de sabor. Revisión estática de consumidores conocidos; búsqueda global GitHub no devolvió coincidencias incluso para identificadores existentes. No hay ejecución local completa: sin acceso de red para clonar repositorio o instalar dependencias en entorno disponible; CI del SHA nuevo pendiente. No se inspeccionó DB productiva, no se confirmó backup reciente ni versión EasyPanel exacta. Validar Quality CI completo, migración efímera, tipo/lint/tests/build; respaldar PostgreSQL y comprobar capacidad de restauración antes de despliegue manual de alento-app. No desplegar con CI fallido. Validar administrador en escritorio/móvil, crear borrador o configurar producto con autorización, probar selección, precios, carrito/edición, POS/WEB, cocina, recibos, historial, Chatwoot, inventario y regresión Inseparable; evitar pedidos reales de prueba sin permiso. Reversión antes de ventas: revertir código y conservar columnas aditivas; no ejecutar db reset/push ni revertir destructivamente migración. Después de crear/vender nuevo combo, no volver a versión anterior que no reconoce ingredientes sin desactivar oferta y plan de compatibilidad de históricos. Pendiente: CI exacto, backup, despliegue, creación manual y validación real del combo.

### Combos de ingredientes configurables y mitades — 2026-12-12

El responsable confirmó mediante captura de Cocina que Combo Navideño llega a producción (WEB-1262, pizza completa); solicitó cantidad configurable, pizza completa o mitad y mitad y los mismos colores de ingredientes de Arma Tu Pizza. Propuesta visual y funcional aprobada explícitamente. Base main 3cd1021209df4a803cc60fba40bac2700b511111, Quality CI #474 aprobado. Se conserva el precio fijo por tamaño y la selección de un acompañante y una bebida; no se cambia el Inseparable ni los productos existentes. El campo ingredientCount ya disponible admite de 1 a 6 (0 sigue siendo especialidades). Para pizza completa se eligen exactamente N ingredientes activos distintos; para mitad y mitad, N en cada mitad, permitiendo repetir un ingrediente entre mitades pero no dentro de una. No se cobra extra, no se habilitan porciones dobles. Ambos modos disponibles para todos los combos de ingredientes, sin migración ni variable nueva.

Archivos: src/lib/comboConfiguration.ts comparte límites, validación de secciones y snapshots; src/lib/orderConfiguration.ts amplía ComboPizzaSnapshot con mode/firstHalfIngredients/secondHalfIngredients; ingredients histórico se conserva para pizza completa, y en mitades se guarda lista vacía y las dos listas separadas. /api/menu-admin y /interno/menu permiten elegir cantidad; PublicProductConfigurator y StructuredPosPageV2 usan nuevo componente compartido ComboIngredientPicker, con selección y contadores por sección, y edición POS conserva ambas mitades. orderLineNormalizer reconstruye desde IDs y catálogo vigente, valida modo, cantidad, duplicados y disponibilidad, sin confiar en precio del cliente. orderPresentation conserva presentación anterior y añade las mitades a lectores compartidos (carrito, recibos, pedidos, Chatwoot). Cocina reutiliza KitchenIngredientBlock e ingredientTone, no KitchenFlavorBadge para ingredientes; muestra completa o dos bloques separados con los colores existentes. Inventario conserva consumo de base y componentes, sin activar recetas de ingredientes personalizados. Sin cambios de esquema, datos productivos, precios existentes, estados, n8n, autenticación o infraestructura.

Pruebas añadidas: precio fijo, cantidad de tres, mitades con ingrediente compartido, rechazo de mitades incompletas/duplicadas/inactivas, reconstrucción servidor y consumo base/acompañante. Se preservan pruebas anteriores. Revisión estática, sin ejecución local ni render en navegador disponible en esta sesión. Quality CI del nuevo SHA pendiente al registrar. Desplegar manualmente solo alento-app cuando CI apruebe; verificar que combo ya configurado con N=2 admita ambos modos, POS/web, edición carrito, Cocina (colores de familias, no morado genérico), recibos y Chatwoot; probar también un combo de otra cantidad y regresión Inseparable sin crear pedidos reales sin autorización. Reversión: código anterior solo antes de recibir pedidos por mitades; después preservar lectores y normalizador compatibles en una corrección hacia adelante. No revertir datos ni eliminar históricos. Pendiente CI, despliegue y validación de esta ampliación.

### Precios y opciones no disponibles de combos — 2026-12-12

Incidencia reportada con capturas productivas: Combo Antojo mostraba $19.900 en menú y $14.900 al configurar/carrito. Editor genérico PATCH escribía Product.basePrice mientras compra calculaba componentes menos comboDiscount. Al intentar corregir descuento de $7.900 a $2.900, constructor mostraba siete bebidas vinculadas, cinco activas visibles, y servidor rechazaba las restantes. Causa confirmada en código: startCombo preservaba IDs de opciones vinculadas aunque filtros de pantalla solo mostraban activos. Identidad de los dos productos no verificada en DB. Propuestas visuales de precio calculado solo lectura y panel ámbar de opciones no disponibles aprobadas por el responsable; autorización final "adelante" para publicar juntas. Base main 61049013344d2bb8a74472ac8d29d61f94f17148, Quality CI #475 aprobado.

Cambios: src/lib/comboConfiguration.ts comparte cálculo de rango comercial usando estimador vigente y adaptador de registros, así como detección de IDs no disponibles. /api/catalog, /api/menu-admin y ficha pública /menu/[slug] muestran precio derivado de reglas actuales, no basePrice persistido del combo; catálogo excluye tamaños, especialidades y componentes inactivos, conserva modalidad de ingredientes y precios fijos. /menu muestra Desde cuando hay rango variable. Editor general /interno/menu omite basePrice de COMBO, muestra precio solo lectura y acceso a Configurar combo y precio (confirma descarte de cambios sin guardar); PATCH rechaza precio directo de COMBO, permite metadatos y edición normal de otros productos. Constructor muestra opciones vinculadas no disponibles por sección (tamaños, sabores, antojos, bebidas), nombres reales de relaciones cuando disponibles, retiro individual o masivo explícito, conteo de activos y bloqueo de guardado hasta retirar referencias inválidas. Se conserva validación servidor de opciones activas, no se modifica normalizador de órdenes, descuentos, precios fijos ni snapshots históricos. No se reactiva ni elimina ningún producto; cambios de relaciones solo cuando administrador guarda. Sin migración ni variables nuevas.

Pruebas añadidas: rango/estimación Antojo con descuento $2.900, diferencia respecto a basePrice desactualizado, exclusión de opciones inactivas, cantidades/recargos, rango fijo Navideño, regresión especialidades, normalizador Antojo y PATCH de combos/productos normales, detección siete IDs vs cinco activos. Revisión estática; no ejecución local completa ni render en navegador disponible. Quality CI del SHA nuevo pendiente al registrar. Desplegar manualmente solo alento-app tras CI verde; abrir Combo Antojo, retirar opciones no disponibles, confirmar cinco bebidas 1,5 L, valor normal $22.800 y descuento $2.900, guardar y volver a abrir. Verificar catálogo, configurador, carrito nuevo y POS a $19.900, Inseparable y Navideño sin regresión; no crear pedidos reales sin autorización. Cachés y carritos anteriores pueden conservar valores hasta recargar/reseleccionar; servidor conserva autoridad. No se cambian datos productivos automáticamente ni imágenes de publicidad. Reversión: revertir commit de código; no revertir relaciones que el administrador haya guardado válidamente ni históricos. Pendiente CI exacto, despliegue y validación productiva.

### Compra asistida: un paso por mitad de combo — 2026-12-12

Solicitud del responsable con captura de móvil: Combo Navideño renderizaba las dos listas de ingredientes en un único paso, obligando a desplazarse para descubrir la segunda mitad. Propuesta visual interactiva aprobada explícitamente. Base main 662424104584929e548e3447094fe964e17c2db7, Quality CI #476 aprobado. Se mantiene elección completa/mitad y mitad en el primer paso de ingredientes. Para HALF_HALF se agrega un paso consecutivo dinámico por la segunda mitad, con título, progreso recalculado, diagrama de mitad activa, colores diferenciados, contador, resumen de primera mitad y CTA Siguiente mitad. Se reinicia desplazamiento al avanzar/regresar; el borrador conserva selecciones por sección incluso al alternar modalidad. La primera mitad solo exige validar sus propios N ingredientes; la segunda valida su sección y el agregado final exige todas las secciones. Se conserva omisión de pasos de componentes con única opción y no se modifica el precio.

Archivos: PublicProductConfigurator.tsx construye pasos desde comboIngredientSections y usa completeComboIngredientSection, con progreso y navegación existentes; ComboIngredientPicker.tsx agrega prop opcional stepSection, renderiza solo sección solicitada en web, mantiene comportamiento simultáneo por defecto en POS. comboConfiguration.ts extrae validación de sección y la reutiliza en validación completa sin cambiar reglas del normalizador, precio ni snapshot. comboConfiguration.test.ts agrega regresiones de cantidad de secciones, avance con segunda mitad vacía, validación completa, cambio de modalidad, duplicados/inactivos y cantidades configurables. Sin cambios de datos, API, PostgreSQL, inventario, Cocina, POS ni variables. Se revisó estáticamente la implementación y ejecutó una comprobación aislada de la lógica extraída en Node 22 con resultado correcto; no se pudo clonar/instalar dependencias ni ejecutar la suite completa o verificar interfaz en navegador local (DNS GitHub no disponible). CI del SHA nuevo pendiente al registrar.

Desplegar manualmente solo alento-app si CI verde. Validar móvil/escritorio: completa conserva 5 pasos cuando ambos grupos son elegibles; mitades 6, primera lista no contiene segunda, Siguiente mitad solo habilitado con cantidad correcta, scroll al inicio, segunda muestra resumen y su lista, regresar preserva ambas selecciones, cambiar a completa elimina paso adicional, acompañante/bebida/nota y carrito mantienen precio y snapshot. Los conteos varían con componentes/tamaños de opción única; probar Antojo e Inseparable, sin pedidos reales sin autorización. Reversión: revertir commit visual/flujo, sin migraciones ni efectos en históricos. Pendiente CI, despliegue y validación productiva.

### Unificación visual de mitades en POS, web y Cocina — 2026-12-12

Solicitud del responsable tras probar el Combo Navideño: reutilizar la disposición de dos columnas de ingredientes en Arma Tu Pizza del POS, reutilizar la pizza dividida en Pizza de 2 sabores y Arma Tu Pizza del cliente, e integrar visualmente la modalidad mitad y mitad. Propuesta aprobada explícitamente. Base main 9b22705efa78a3df1fd04cef611b8a315b6bfcb1; Quality CI #477 aprobado. Capturas aportadas muestran pedidos por mitades y configurador POS del combo. No se ha verificado la versión exacta de EasyPanel de esas capturas.

Implementación exclusivamente de presentación/navegación: PizzaHalfIndicator.tsx centraliza el gráfico de pizza dividida, con mitad activa en pasos públicos y ambas resaltadas en POS; comparte PizzaHalfGlyph compacto con la etiqueta de Cocina. pizzaHalfPresentation.ts comparte estilos de selección, colores de paneles y títulos de pasos de Arma Tu Pizza. ComboIngredientPicker conserva lógica de cantidades y usa gráfico y estilos comunes. PublicProductConfigurator muestra el gráfico en los pasos de primer/segundo sabor y resumen del primero. CustomPizzaConfigurator conserva pasos independientes en web; con halfLayout=columns explícito desde StructuredPosPageV2, reúne ambas mitades en el último paso, con dos paneles responsive rojo/azul, selección y contador independientes, filtro/búsqueda compartidos, precios por ingrediente y total vigentes. Se conserva configuración inicial, navegación y edición del carrito. Cocina reutiliza una etiqueta de modalidad de tamaño visual similar a las otras tarjetas, sin cambiar bloques de ingredientes, colores de familias, estado ni datos. No se altera el número de ingredientes permitido, reglas de precios (incluido cobro por mitad en Arma Tu Pizza), inventario, APIs, esquema, snapshots, variables o servicios.

Pruebas: revisión estática de consumidores activos (/interno con StructuredPosPageV2, /menu y /home2). Nuevo pizzaHalfPresentation.test.ts prueba títulos de pasos, tonos, contraste y regresión de precio/snapshot de Arma Tu Pizza. Comprobación local aislada con Node 22 del archivo pizzaHalfPresentation.ts (hash de blob verificado 26ed6417bf7bbb745858e2253df432c8bb436b51): 12 aserciones aprobadas. DNS del entorno no permite clonar GitHub ni instalar dependencias; suite completa, build y render visual no ejecutados localmente. Quality CI del nuevo SHA pendiente al registrar.

Validar CI verde antes de desplegar manualmente solo alento-app. En POS, probar Arma Tu Pizza completa y por mitades, editar carrito, buscar/filtrar ingredientes sin perder selecciones, confirmar precio y dos columnas en escritorio (apiladas en pantallas estrechas). En web móvil/escritorio, comprobar Pizza de 2 sabores y Arma Tu Pizza por mitades, gráfico activo, resumen de primera mitad, avanzar/regresar y precios; regresión del Combo Navideño, Inseparable y pedido en Cocina. No crear pedidos reales sin permiso. Reversión: revertir commit visual, sin migraciones ni cambios de datos. Pendiente CI exacto, despliegue y validación visual productiva.

### Compra asistida coherente en Arma Tu Pizza pública — 2026-12-12

El responsable solicitó que Arma Tu Pizza en la app del cliente tenga el flujo, colores y visual de ingredientes del Combo Navideño, y aprobó la adaptación. Criterio de diseño: usar la compra asistida de combos como referencia para toda experiencia pública; esta intervención no autoriza rediseño global de otras pantallas. Base main 799004a0d09e9d70e0c99e9fa73c750b71555365; Quality CI #478 aprobado.

PublicPurchaseHeader.tsx extrae el encabezado y progreso del configurador público de combos/pizzas; añade accesibilidad a la barra y contraste. PublicProductConfigurator.tsx lo reutiliza junto a clases comunes de pie y CTA. pizzaHalfPresentation.ts centraliza clases de tarjetas y paneles de ingredientes, navegación y confirmación; ComboIngredientPicker.tsx consume exactamente las mismas clases visuales anteriores. CustomPizzaConfigurator.tsx aplica la presentación de compra asistida solo cuando pricingMode=customer y theme=dark, consumidores activos /menu y /home2: encabezado compartido, selección de tamaño/borde/modalidad, gráfico de mitades, panel verde para completa, rojo para primera mitad, azul para segunda, tarjetas de dos columnas con selección marcada y precio individual visible, contador por sección, búsqueda/categorías conservadas, CTA Siguiente mitad y scroll al inicio, precio dinámico y pie fijo de acción. Cuatro pasos completa, cinco mitades, sin añadir pasos ni límites. Mantiene componentes y diseño operador/columnas de POS, salvo atributos accesibles y refactor de clases equivalentes. No cambia cálculo, reglas de cobro, validación, API, estructura de pedidos, inventario, Cocina, migraciones ni variables. No se tocaron rutas públicas de carrito, checkout o cuenta.

Pruebas: nuevo caso en pizzaHalfPresentation.test.ts; comprobación local aislada Node 22 del blob aec94317a979a12e8757f9f90f7fc4f3d8f4c9fb exacto: 21 aserciones aprobadas (equivalencia de clases de combo, colores y número de pasos). Revisión estática de componentes. git ls-remote no pudo resolver github.com por DNS; suite completa, lint/typecheck/build y render visual local no ejecutados. Quality CI del SHA nuevo pendiente al registrar.

Desplegar manualmente solo alento-app tras CI verde. Verificar /menu y /home2 en móvil y escritorio, completa/mitades, selección tamaño/borde, búsqueda y categorías, avanzar/regresar, precio dinámico, carrito; comprobar precio y comportamiento de combos, Pizza 2 sabores y POS sin regresión. No crear pedidos reales sin autorización. Reversión: revertir commit de presentación, sin cambios persistidos. Pendiente CI exacto, despliegue y validación visual productiva.

### Arma Tu Pizza en edición de pedidos — 2026-12-12

El responsable reportó que Arma Tu Pizza no aparecía al agregar productos desde la edición de pedidos; aprobación explícita urgente tras propuesta visual, incluye agregar y editar una pizza personalizada existente. Base main 765080cee6e102ab1ed7e48f2fad3e6535cf6e8d; Quality CI #479 aprobado. Causa: OrderEditStructuredAdder filtraba solo PIZZA_SINGLE/PIZZA_TWO_FLAVORS; dashboard excluía PIZZA_CUSTOM de edición y notas. Se incorpora PIZZA_CUSTOM al listado de pizzas, destacado al principio, deduplicado y buscable. Se reutiliza CustomPizzaConfigurator en tema claro, halfLayout=columns, con tamaño, borde, modalidad, ingredientes, cálculo vigente y nota opcional de hasta 120 caracteres. El editor mantiene los borradores hasta guardar pedido; cancelar no altera las líneas. Edición de pizza existente recupera snapshot válido de ambas mitades, tamaño y borde, conserva nota y actualiza subtotal estimado. Configuraciones inválidas/productos fuera de catálogo muestran error sin sustituir históricos; ingredientes inactivos siguen bloqueados por validación vigente. No se modifican rutas de API, reglas de cobro, inventario, permisos ni estados. PATCH /api/orders/[id]/edit ya normaliza PIZZA_CUSTOM para líneas nuevas y existentes, recalcula totales y aplica su manejo vigente de pagos y auditoría; no se altera ese comportamiento. El editor conserva restricción de pedido confirmado/en preparación. No se agrega soporte nuevo para combos de ingredientes en edición (fuera del alcance).

Archivos: OrderEditStructuredAdder.tsx, OrdersCardsDashboardV3.tsx, CustomPizzaConfigurator.tsx (nota opcional solo en esta integración), orderEditPizza.ts y orderEditPizza.test.ts. Pruebas de catálogo, recuperación de snapshot y precio por mitades agregadas. Node 22: 13 aserciones aisladas aprobadas sobre blob exacto f085ff5a7452df3ab696bb1b333023c73b06d2a4; git ls-remote falla por DNS, no se ejecutó suite completa/build local ni render. CI del nuevo SHA pendiente al registrar. Desplegar manualmente alento-app tras CI verde. Validar alta de pizza completa/mitades, editar configuración existente, notas, cancelar, cantidades, subtotal, descuento, saldo/efectivo, Cocina y recibo, sin crear pedidos reales de prueba sin autorización. Revisar que una modificación de preparación ya iniciada se coordine con Cocina: no se cambia la lógica existente de preparedQuantity. Reversión: revertir código de interfaz; pedidos estructurados siguen legibles. Pendiente CI, despliegue y comprobación productiva.


## 2026-12-12 — Comprobante de combos personalizables (aprobado por el responsable)

Pedido de referencia POS-1270: el presentador genérico concatenaba tamaño, mitades y componentes. Se reutiliza `presentComboOrderConfiguration` mediante `presentReceiptCombo` en orderPresentation.ts, exclusivamente para comprobantes de combos con pizza de ingredientes; mantiene pizzas múltiples y especialidades históricas en combos mixtos. Encabezado y precio de línea sin cambios, título por pizza y forma, recuadros apilados de mitades o ingredientes completos, un ingrediente por línea; grupos debajo con etiqueta y valores separados. Antojo se muestra como Acompañante solo en esta presentación; no se renombra el grupo persistido. HTML/impresión 80 mm y PNG server-side consumen el mismo modelo; PNG mide el ancho real de los glifos y HTML permite saltos de palabras largas. Combos tradicionales y POS_SNAPSHOT conservan la salida anterior. Sin cambios en cálculos, configuraciones, datos, APIs de escritura, inventario, pagos, Cocina ni comanda de repartidor. Sin migración ni variables nuevas.

Archivos: src/lib/orderPresentation.ts, src/lib/orderPresentation.test.ts, src/app/pedidos/[id]/imprimir/page.tsx y src/app/api/orders/[id]/receipt-image/route.ts. Base main c42cfe5387961670b47e5ab0caed1e34321725c6, Quality CI #480 aprobado. Diseño gráfico aprobado en chat; 13 aserciones aisladas y tsc estricto sobre copia local del presentador y nuevo helper aprobados (Node 22), no suite completa ni build local: GitHub no resuelve por DNS desde el entorno de ejecución. Se añaden regresiones Vitest para mitades, completa histórica, cantidades, mixtos, otras configuraciones y datos incompletos. CI del nuevo commit pendiente al registrar; comprobar resultado exacto antes del despliegue manual de alento-app. Validar reimpresión del pedido existente POS-1270 (sin crear pedidos), PNG y HTML térmico, completa, nombres largos, grupos, múltiples pizzas, totales/pagos y que Arma tu pizza y combos tradicionales no cambien. Riesgo: mayor longitud de papel; no se ha verificado el render real. Reversión: revertir el commit completo, sin restauración de datos. No se ha tocado EasyPanel. Pendiente CI y validación productiva.


## 2026-12-13 — Unificación de compra guiada del cliente (aprobado por el responsable)

Base main 68f3e3a25f4cf37a48240bfcdaa03d16c04e676e, Quality CI #481 aprobado. Problema: cinco variantes con resumen, tamaños de tarjetas, ayudas y pasos inconsistentes; mockups móvil/escritorio aprobados en conversación. Implementación: PublicPurchaseHeader, nuevo PublicPurchaseControls, PublicProductConfigurator, CustomPizzaConfigurator (rama pública), ComboIngredientPicker, pizzaHalfPresentation, nuevo publicPurchaseFlow y publicPurchaseFlow.test.ts. Nuevo estándar obligatorio en AGENTS.md, UI_VISUAL_SYSTEM.md, MENU.md, ARCHITECTURE.md y FEATURE_INVENTORY.md. Compra tradicional 1 paso, dos sabores 3, Arma Tu Pizza 2/3, Combo Navideño actual 4/5, Combo Antojo 1, demás combos dinámicos. Sin paso separado de notas; conserva nota de cocina donde existía; no se agrega contrato nuevo a Arma Tu Pizza. No se tocó menu/page.tsx ni globals.css porque ya integran los configuradores y los estilos se comparten en componentes/clases. POS conserva navegación y presentación operativa; fórmulas, builders, validación server, carrito, snapshots, pedidos, inventario, pagos, schema y servicios sin cambios. Se deja visible una decisión obligatoria sin opciones, sin permitir alta; el borde incompatible no se sustituye por otro de pago.

Pruebas previas: 14 aserciones aisladas JavaScript aprobadas sobre cuerpos exactos de helpers (blobs e66dcc2dfd8b595b03ec99694a03ae3b8628db97 y 8cbaed4d1414afb77ab41c5a721d3e33085cdb7a, retirando anotaciones de parámetros/tipos) para títulos, completa/mitades, combos de varias unidades, opciones fijas y catálogo vacío, POS sin cambio. Se añaden 10 pruebas Vitest; aún no ejecutadas en suite completa. git ls-remote falló por DNS en contenedor, por tanto no se ejecutó build/typecheck/lint completo local ni navegador. CI del commit nuevo pendiente al registrar. Validar Quality CI exacto antes de desplegar manualmente alento-app. No hay migraciones ni variables nuevas. Validación: pizzas de todos los tipos, combos simples/varias pizzas, selección y cambio de borde, ida/vuelta, cambios completa/mitades, min/max, catálogo vacío, precios y nota, carrito local sin confirmar pedido, 320/390 px, escritorio, PWA y teclado; no crear ventas reales. Riesgo: cambio de recorrido público y posibles errores de render o regresión de accesibilidad; CI no sustituye prueba real. Reversión: revertir commit completo sin restaurar datos. EasyPanel sin cambios; pendiente despliegue/validación productiva.


## 2026-12-13 — Refinamiento visual de compra guiada oficial

Responsable aprobó la nueva referencia gráfica y aclaró aplicación global, no exclusiva del Combo Navideño. Base main 36b2f9a3f7c2ad94f4938554da29ec0d8933d6d5, Quality CI #482 aprobado (https://github.com/deswebgroup/alento-app/actions/runs/49154954856). Causa: Choice imponía altura fija a fotos cuadradas; Optional y resúmenes usaban estilos grises y flechas pequeñas. PublicPurchaseControls centraliza media 1:1 object-contain y desplegable rojo con icono y chevron; PublicProductConfigurator y CustomPizzaConfigurator reutilizan Optional para revisión y variantes semánticas. ComboIngredientPicker hereda Choice sin cambio propio. Sin cambios a pasos, footer, datos, precios, POS, Cocina, carrito, imágenes almacenadas, API, migraciones ni infraestructura. Se documenta en AGENTS.md, UI_VISUAL_SYSTEM.md, MENU.md, HANDOFF y CURRENT_STATE. Pruebas de regresión de render estático añadidas en PublicPurchaseControls.test.ts (cinco casos); no se ejecutó suite/build local: git ls-remote falló por DNS; CI del nuevo SHA pendiente al registrar. Validar 320/390 px y escritorio, fotos sin recorte, textos largos, selección y estados deshabilitados, desplegables abiertos/cerrados y navegación por teclado; verificar borde requerido, notas y resumen en tipos aplicables. Riesgo: mayor longitud de scroll por fotos cuadradas. Reversión: revertir commit completo sin restaurar datos. EasyPanel intacto, despliegue manual alento-app y validación real pendientes.


### 2026-12-13 — Corrección del Quality CI #483 (compra guiada)

Incidente: Quality CI #483 del SHA 5019609a904fa213c39c8dd4cbe75b45b18ef13e falló en ESLint por dos llamadas a React.createElement con children dentro de props, líneas 33 y 45 de PublicPurchaseControls.test.ts. Dependencias, Prisma, migraciones efímeras y consistencia de esquema aprobados; TypeScript, pruebas y build no se ejecutaron. https://github.com/deswebgroup/alento-app/actions/runs/49156372653. El responsable confirmó que no desplegó esa revisión y aprobó la corrección técnica en conversación. Solución: pasar los hijos como tercer argumento de createElement y declarar children?: ReactNode en PublicPurchaseOptional para admitir la firma de React sin cambiar el render. Se conservan las cinco pruebas, sus aserciones y los controles de CI. Seis comprobaciones estáticas de fuente aprobadas (argumentos, cinco casos, aserciones intactas y único cambio de tipo). No se pudo clonar el repositorio para ejecutar lint/typecheck/tests/build local: DNS de GitHub no resuelve en el contenedor. CI del nuevo SHA pendiente al registrar. Sin cambios visuales, comerciales, datos, configuración, infraestructura ni migraciones. Advertencias no bloqueantes ajenas al cambio fuera del alcance. No desplegar hasta CI completo aprobado; después validar compra guiada real en móvil/escritorio. Reversión: revertir la corrección si fuera necesario; el SHA previo #483 sigue bloqueado para despliegue. EasyPanel no modificado.


## 2026-12-13 — Carrito público: organización visual de productos (aprobado)

Base main ea4b3811b3b253f8ca1632749cab033ac0a40186, Quality CI #484 aprobado (https://github.com/deswebgroup/alento-app/actions/runs/49157199729), resuelve incidente #483. El responsable pidió mejorar lectura de pizzas en carrito y aprobó propuesta de estructura en conversación. Causa: /cart mostraba item.detail en párrafo de bajo contraste truncado a tres líneas junto a foto. Se añade PublicCartLine.tsx y presentPublicCartConfiguration en orderPresentation.ts; /cart/page.tsx sustituye únicamente render de líneas. Fuente de verdad son snapshots mediante presentadores existentes; flavorNames opcional de combo conserva texto previo. Tamaño/borde/forma en cabecera, bloques a ancho completo, mitades rojo/azul, grupos separados, nota visible, imagen cuadrada contenida, precio al pie. Fallback de detail sin reconstrucción para simples/ausentes/no reconocidos; no se modifica Home2, POS, Cocina, checkout, upsell, subtotal, callbacks, persistencia, APIs, precios, datos, infraestructura ni migraciones. Se registra estándar en AGENTS.md, UI_VISUAL_SYSTEM.md, MENU.md, ARCHITECTURE.md, FEATURE_INVENTORY.md, HANDOFF y CURRENT_STATE.

Pruebas: nueve nuevos casos Vitest en publicCartPresentation.test.ts; se ejecutaron aisladamente los cuerpos de funciones y pruebas (anotaciones TypeScript retiradas, comparador JavaScript), junto con cinco casos anteriores de orderPresentation.test.ts: 14 casos, 36 aserciones aprobadas. Comparación exacta de la página confirma que handlers y todo lo posterior a las líneas (upsell, resumen, checkout) quedan intactos. git ls-remote en contenedor falló por DNS, no lint/typecheck/Vitest/build completo ni navegador local. CI exacto del nuevo commit pendiente al registrar. Validar móvil 320/390 px, escritorio, mitades, completos, combos tradicionales/personalizables/múltiples, nombres largos, notas, fallback y sin imagen; probar cantidades/eliminación y subtotal sin confirmar ventas reales. Riesgo: tarjetas más altas por mostrar todos los datos. Reversión: revertir este commit sin restauración de datos. EasyPanel intacto, despliegue manual alento-app únicamente tras CI verde; validar producción antes de cerrar.


## 2026-12-13 — Contador compacto de ingredientes en carrito (aprobado)

Base main 3d46e7900764317ef236f2661abd8074d9befadf, Quality CI #485 aprobado (https://github.com/deswebgroup/alento-app/actions/runs/49158763847). El responsable pidió destacar cantidades por percepción de valor y aprobó la versión compacta de la propuesta. PublicCartLine añade contador rojo/azul de 32 px, texto accesible, bloques compactos y filas sencillas de grupos. orderPresentation.ts aporta ingredientCount opcional de listas de selecciones reales; completa/mitades independientes, extras por selección (no unidades), no billableIngredientCount. Datos ausentes/incompletos sin contador; listas vacías explícitas 0; sin inferir ingredientes de sabores ni sumar grupos. Presentador de combo conserva salida por defecto; no se modifica factura, POS, Cocina, precio, checkout, storage, datos, esquema, APIs ni infraestructura. Se documenta en AGENTS.md, UI_VISUAL_SYSTEM.md, MENU.md, ARCHITECTURE.md, FEATURE_INVENTORY.md, HANDOFF y CURRENT_STATE.

Pruebas: seis nuevos casos y actualización de expectativas existentes en publicCartPresentation.test.ts; ejecución aislada de cuerpos exactos de presentadores y casos con anotaciones TypeScript retiradas, comparador JavaScript: 20 casos, 46 aserciones aprobadas incluyendo cinco anteriores de facturación. git ls-remote falló por DNS en contenedor; no lint, typecheck, Vitest completo, build ni navegador local. CI del nuevo SHA pendiente al registrar. Validar 320/390 px y escritorio, nombres largos, 3/2 ingredientes, 0 y datos ausentes, completos, combos múltiples, extras, precio y acciones intactos, lector de pantalla; sin crear pedido real. Riesgo: bloque estrecho con nombres largos; mantener wrap y apilado. Reversión: revertir commit completo, sin restaurar datos. EasyPanel no modificado; despliegue manual alento-app tras CI verde y validación real pendientes.


## 2026-12-13 — Sistema integral de configuración de productos POS (aprobado)

Base main c79f5c00323d6b89eb042742d5d09c0a6b7332dd, Quality CI #486 aprobado (https://github.com/deswebgroup/alento-app/actions/runs/49159407730). Responsable aprobó mockups de configuración operativa de una pantalla, tema claro y mismas tarjetas, desplegables y mitades del cliente. Causa: StructuredPosPageV2 tenía render independiente para pizzas y combos, y Arma tu pizza usaba wizard; se unifican mediante PublicPurchaseControls, PublicPurchaseHeader, OperatorPurchaseShell/Section, PurchaseSelectionPanel, CustomPizzaConfigurator con operatorLayout compact explícito y ComboIngredientPicker operator explícito. Tamaño/borde, mitades paralelas en escritorio y apiladas/plegables en móvil, filtros de catálogo, conteo por mitad, grupos con fotos 1:1 cuando varias opciones, notas existentes plegables, pie fijo. purchaseValidationError presenta errores de constructores canónicos y evita confirmar incompletos. No se cambian los constructores, estimadores, normalizador, alta/edición de líneas, borrador persistente, carrito interno, precios, descuentos, inventario, pagos, Pedidos, Cocina, API, schema, infraestructura ni variables. No se añade nota a tipos que no la admitían. Se mantiene layout anterior de OrderEditStructuredAdder y el recorrido público, no se eliminan componentes o CSS legacy. Los nuevos modales evitan el selector CSS anterior por z-50/alento-card. Documentación: AGENTS.md, POS.md, POS_CONFIGURATOR_VISUAL.md, UI_VISUAL_SYSTEM.md, ARCHITECTURE.md, MENU.md, FEATURE_INVENTORY.md, HANDOFF y CURRENT_STATE.

Pruebas previas: 13 comprobaciones (5 aserciones JS aisladas sobre cuerpo exacto de purchaseValidationError sin anotaciones y 8 verificaciones estáticas de fuente: helpers previos, handlers POS, integración, rama pública/edición, límites de combo, controles y disponibilidad). Se añaden 7 casos Vitest de render estático y helper; no ejecutados localmente. git ls-remote falló por DNS, por tanto no se ejecutó lint/typecheck/Vitest/build completos ni navegador local. Quality CI del nuevo SHA pendiente al registrar. Validar altas y edición en borrador sin confirmar venta real, todos los tipos, mitades/contadores, filtros, tamaños/bordes incompatibles, grupos min/max, precio parcial/total y descuentos, restauración de borrador según contrato existente, notas admitidas, edición desde Pedidos y cliente sin regresión, teclado, móvil 320/390 px y escritorio. Riesgo: POS crítico; revisar scroll, colapso y selección previa del catálogo. Reversión: revertir commit completo, sin restauración de datos. EasyPanel no modificado; desplegar manualmente solo alento-app tras CI verde y validar producción antes de cerrar.


## 2026-12-13 — POS: orden fijo y eliminación de desplegables (aprobado)

Base main 9cb456773ec80ff24e2a3fb008b4e214102ad350, Quality CI #487 aprobado (https://github.com/deswebgroup/alento-app/actions/runs/49161859221). Tras revisión de capturas del POS, responsable solicitó tamaño, borde, ingredientes/sabores y notas en ese orden, paneles siempre visibles y sin gráfico de pizza completa/mitades; aprobó la propuesta visual. StructuredPosPageV2 y variante compactOperator de CustomPizzaConfigurator usan OperatorPurchaseSection para borde, extras, notas y grupos; PurchaseSelectionPanel usa sección fija sin details/summary ni chevron. ComboIngredientPicker omite PizzaHalfIndicator solo con operator=true. Se conserva selección de forma textual, colores, contadores, filtros, imágenes reales de productos de combo, límites y validación de builders, precios y acciones al pie. Arma tu pizza muestra borde aun sin tamaño, deshabilitado hasta elegir tamaño. Los combos mantienen solo opciones admitidas por catálogo; no se añade borde o nota inexistente. La compra pública conserva íntegra su rama, desplegables y gráfico; edición desde Pedidos conserva recorrido previo. No se cambian datos, reglas comerciales, handlers, APIs, almacenamiento, infraestructura ni migraciones.

Pruebas: 13 comprobaciones estáticas aprobadas sobre orden, ausencia de desplegables/indicador en rama POS, panel fijo, conservación exacta de handlers y rama pública/edición, confirmaciones y builders. PublicPurchaseControls.test.ts actualiza el caso operativo, añade regresión de desplegable público y comprueba ausencia de details/summary/chevron en mitades fijas. Suite local no ejecutada: git ls-remote volvió a fallar por DNS. CI del nuevo SHA pendiente al registrar. Validar en navegador todos los configuradores, tamaños y borde, ambas formas, filtros, grupos, notas existentes, precio/confirmación/edición en borrador y cliente sin regresión; móvil 320/390 px, tablet y escritorio, sin confirmar ventas reales. Riesgo: más desplazamiento vertical con todo visible; pie fijo y grillas se conservan. Reversión: revertir commit completo sin restaurar datos. EasyPanel no modificado; despliegue manual solo alento-app tras CI aprobado. Esta revisión sustituye las reglas de plegables del POS registradas para #487; documentación histórica del incidente/cambio anterior se conserva.


## 2026-12-13 — Carrito integral cliente/POS y fotografía de acompañante único (aprobado)

Base main b46e937c99e6815be9682c96b6d4745d505985af, Quality CI #488 aprobado (https://github.com/deswebgroup/alento-app/actions/runs/49163385081). El responsable aprobó reutilizar tarjetas públicas en POS claro y mostrar foto cuadrada de acompañantes del Combo Antojo como Navideño. Causa: StructuredPosPageV2 ocultaba imagen si una sola opción; PosCartLine tenía presentación separada, sin render de PIZZA_CUSTOM, y edición custom excluida del botón pese a existir editCartItem. Solución: PublicCartLine tema claro/oscuro, misma estructura y presentador, mitades por ancho del panel, PosCartLine adaptador de foto y acciones; habilitar edición de configurables con producto disponible y pasar imagen de opción sin condición de cantidad. Editar es botón explícito e independiente; cantidad y eliminación por decremento conservan callbacks, no se introduce eliminación completa nueva. Foto POS resuelta desde catálogo sin guardar nuevos datos. Si falta catálogo/foto, fallback; no se inventan imágenes. Cliente conserva tema oscuro y acciones. No se alteran constructores, presentador, snapshots, borrador, precios, subtotal, checkout, inventario, pagos, APIs, base de datos, infraestructura ni CSS legacy. Documentación AGENTS, POS, POS_CONFIGURATOR_VISUAL, UI_VISUAL_SYSTEM, ARCHITECTURE, MENU, FEATURE_INVENTORY, HANDOFF y CURRENT_STATE.

Pruebas: 12 comprobaciones estáticas sobre integración, tema, ancho, acciones, precio, fotos, edición y conservación exacta de changeQty y bloque guardado custom. Cuatro casos nuevos de render estático en PublicCartLine.test.ts para ambos temas, conteos, notas, acciones, combos y simples. No se ejecutó suite local ni build: git ls-remote volvió a fallar por DNS (Could not resolve host: github.com). CI del nuevo SHA pendiente al registrar. Validar fotos únicas y múltiples, tarjetas completas/mitades/extras/combos y notas, cantidades, decremento a cero, editar y guardar custom con cantidad >1, recuperación de borrador, precios y checkout sin crear venta real, panel lateral estrecho, móvil y escritorio, cliente sin regresión. Riesgo: altura de tarjetas con ingredientes completos; apilado depende de ancho disponible. Reversión: revertir commit completo sin restaurar datos. EasyPanel no modificado; despliegue manual alento-app solo tras CI verde, validación productiva pendiente.


## 2026-12-13 — Densidad compacta de tarjetas del POS (aprobado)

Base main bbb5cb29500bc862546bab75bea8dcdaef556ad5, Quality CI #489 aprobado (https://github.com/deswebgroup/alento-app/actions/runs/49165622917). El responsable validó la presentación y edición en POS mediante captura y pidió compactar las tarjetas; aprobó la propuesta gráfica compacta. PublicCartLine mantiene una sola estructura y presentador, con densidad compacta solo en tema claro de POS: miniatura 48 px, margen interior 8 px, contador 26 px, menores espacios entre bloques, Editar independiente a la derecha, control de cantidades más bajo con puntero fino (32 px de alto; conserva 48 px por defecto para interacción táctil). Se elimina la etiqueta visual redundante Ingredientes en mitades y el título Pizza redundante en una pizza de combo con mitades; se conservan encabezados de múltiples pizzas, nombres completos, contador accesible, grupos y notas. Mitades siguen respondiendo al ancho disponible. No se modifica adaptador PosCartLine, cliente oscuro, presentador, callbacks, cantidades, precios, catálogo, borradores, checkout, base de datos ni infraestructura.

Pruebas previas: 15 comprobaciones estáticas de fuente aprobadas sobre estilos, alcance, contadores, accesibilidad y acciones conservadas. PublicCartLine.test.ts añade una regresión de densidad por tema; no se ejecutó Vitest, lint, TypeScript o build local porque git ls-remote falló por DNS (Could not resolve host: github.com). CI exacto del nuevo SHA pendiente al registrar. Validar altura y legibilidad real de tarjetas, nombres largos, panel estrecho, móvil/táctil y escritorio con ratón; edición, incremento/decremento, notas, grupos, precio y cliente sin regresión. No confirmar pedidos reales. Riesgo: encabezados largos con Editar a la derecha pueden ocupar más de una línea; conservar wrap. Reversión: revertir commit completo sin restaurar datos. EasyPanel intacto; desplegar manualmente solo alento-app tras CI verde y validar producción.
