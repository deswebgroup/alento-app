# Alentó Mobile — arquitectura propuesta y laboratorio

## 2026-12-24 — Integración única aprobada (PR #33)

Se conserva main web 007b32b íntegro y se integra únicamente APK Pizza 0.1.5 (code 6), paquete existente y origen https://alentopizza.com. Se retiran del árbol activo core/customer/staff/proPilot/lab y sus CI; historial recuperable en 11de9ef. GPS nativo no conectado: fuentes Kotlin de referencia en ese SHA, no activar permisos ni puente hasta validar transporte y API. CI previo Android 51658377415 y 51658377419 verde; CI integración pendiente. Restricciones web antiguas se conservan temporalmente hasta revisar consumidores y transición de dominios; no retirar DNS ni EasyPanel. Reversión por revert del merge. Siguiente: CI exacto, limpieza web de dominios y validación física.

## 2026-12-24 — Decisión vigente: APK única Alentó Pizza

Responsable aprueba unificación y reutilización del piloto Pizza. Sustituye decisión de dos aplicaciones y dominios separados. Origen único https://alentopizza.com, mismo paquete com.alentopizza.mobile.customer.pilot y firma existente, candidato 0.1.5-pilot code 6. Roles y autenticación web existentes; no duplicar negocio. Primera fase solo cambia origen, versión, pruebas de origen y CI del piloto. GPS nativo aún no integrado: validar transporte aislado antes de reutilizar servicio Kotlin y API canónica; permisos bajo demanda, detener al desactivar/revocar, conservar GPS web. BRIDGE_TIMEOUT 0.1.4 Pro confirmado físicamente incluso con permisos manuales; causa no confirmada. Pro y dominios anteriores quedan históricos, no retirar hasta inventario y validación; sin cambios main, DNS, DB o EasyPanel en esta fase. CI, firma, DAL raíz y prueba física pendientes; no afirmar APK operativa. Reversión por revert y build superior. Siguiente: verificar CI exacto, asociación raíz y navegación/roles; luego propuesta técnica del puente GPS.

Fecha: 2026-12-14. Responsable aprobó iniciar la fase aislada, sin frenar cambios de la web en main. Base b4a6d66d6c8749e29913ddf124d7bf4504212211; Quality CI de base: https://github.com/deswebgroup/alento-app/actions/runs/49408615455 (aprobado antes de esta incorporación). Rama feat/alento-mobile-foundation. No fusionar ni desplegar sin autorización específica.

## Decisión
TWA con Kotlin y AndroidX Browser como hipótesis arquitectónica, no compromiso irreversible. Dos aplicaciones Android (cliente y personal), proyectos Gradle customer/staff y biblioteca core; futuras capacidades se incorporan por módulos cuando exista una necesidad aprobada. La web existente sigue siendo la fuente de interfaz y negocio, con degradación segura por versión de capacidad. Mantener su release independiente. El laboratorio solo acepta ping/pong versionado y origen HTTPS fijo y verificado por DAL. No hay autenticación, datos, notificaciones, Firebase, GPS, Wallet, WebView ni conexión a producción. No se confía en el nombre de paquete, indicador de cliente, User-Agent ni un mensaje de puente como credencial.

Antes de integrar: validar origen y firma, comportamiento de navegación, permisos y compatibilidad real de Chrome. La comunicación se restringe a comandos conocidos, tamaño y formato limitados, origen y canal comprobados, sin acceso a cookies HttpOnly ni secretos. En futuras funciones privilegiadas usar contratos versionados, autorización de servidor, revocación y validación independiente del dispositivo. Si TWA no cumple un caso de uso, implementar una actividad nativa específica que consuma el mismo backend; no duplicar lógica. Las cookies de TWA pueden compartir perfil Chrome con la web y entre paquetes: aislamiento de audiencia y sesión requiere diseño y pruebas separados antes de activar funciones reales.

## Continuidad operativa
Conservar normalizeOrderLine, idempotencia, precios, cobertura, snapshots, pagos/caja, cocina, inventario, Club y roles; no introducir un segundo checkout ni otro saldo. Web Push actual y n8n no dependen de Android; evaluar CustomerAppInstallation y motor de segmentación antes de FCM; prevenir duplicación de eventos y asociación de dispositivos al cerrar sesión. AGENTS.md prohíbe un camino paralelo GPS: cualquier integración nativa de reparto debe recibir aprobación específica y ampliar el flujo canónico, actualmente /api/repartidor/location con sesión de repartidor y source WEB. No se cambia en este laboratorio. El canje transaccional Club sigue pendiente. No cachear datos financieros, privados ni pedidos offline. Los pagos de comida física conservan sus reglas.

## Aislamiento y releases
El laboratorio no tiene URL de producción, dependencias Node ni migraciones. El APK predeterminado está deshabilitado para navegar. El origen de laboratorio propuesto no está provisionado; requiere aprobación separada. No se utilizan datos o notificaciones reales. El workflow Android Lab CI tiene disparador de rama y no altera Quality CI ni el flujo normal de EasyPanel. Antes de integrar en main revalidar SHA, resolver divergencias sin sobrescribir cambios, obtener CI web y Android y aprobación de fusión. No asumir que GitHub equivale a producción. Reversión antes de fusión: abandonar la rama; no restaurar datos.

## Futuras etapas (todas requieren alcance y aprobación)
1. Prueba de dos APK y comunicación real en entorno aislado; decidir si TWA es suficiente.
2. Cumplimiento Google Play, privacidad, eliminación de cuenta, acceso de revisores aislado, navegación y sesiones cliente/personal.
3. Android funcional como alternativa al navegador; política de compatibilidad y fallback.
4. Push nativo con preferencias, consentimiento, seguridad y deduplicación; Wallet con saldo canónico y QR opaco; proximidad mediante Wallet sin rastrear clientes para publicidad.
5. Alentó Pro: GPS durante operación autorizada, escáner, impresión, alertas, biometría, accesibilidad. Permisos por necesidad y rol.
6. Evolución: widgets, favoritos, pedidos grupales, fidelización, integración de pagos físicos; iOS opcional mediante los mismos contratos.

Ver MOBILE_SECURITY.md y ANDROID_RELEASE.md. No existe evidencia de compilación Android ni validación real hasta obtener resultados del nuevo commit.

Continuidad y resultados vigentes: [MOBILE_CHECKLIST](MOBILE_CHECKLIST.md). El CI #1 falló antes de Gradle; el ajuste de setup-android v4.0.4 requiere verificar el nuevo CI antes de afirmar compilación o APK.

## Fase 2A aprobada

Se mantiene variante bloqueada y se prepara variante conectada de laboratorio, sitio estático aislado y DAL con certificados del mismo artefacto. El CI debe aprobar antes de instalar o desplegar el sitio. El responsable configura DNS/HTTPS y servicio independiente siguiendo [MOBILE_LAB_DEPLOYMENT](MOBILE_LAB_DEPLOYMENT.md). No hay autenticación ni operaciones reales; el ping/pong no otorga identidad. Estado vigente en MOBILE_CHECKLIST.
