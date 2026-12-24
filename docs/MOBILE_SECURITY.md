# Seguridad de Alentó Mobile (fase laboratorio)

## 2026-12-24 — Integración única aprobada (PR #33)

Se conserva main web 007b32b íntegro y se integra únicamente APK Pizza 0.1.5 (code 6), paquete existente y origen https://alentopizza.com. Se retiran del árbol activo core/customer/staff/proPilot/lab y sus CI; historial recuperable en 11de9ef. GPS nativo no conectado: fuentes Kotlin de referencia en ese SHA, no activar permisos ni puente hasta validar transporte y API. CI previo Android 51658377415 y 51658377419 verde; CI integración pendiente. Restricciones web antiguas se conservan temporalmente hasta revisar consumidores y transición de dominios; no retirar DNS ni EasyPanel. Reversión por revert del merge. Siguiente: CI exacto, limpieza web de dominios y validación física.

## 2026-12-24 — Decisión vigente: APK única Alentó Pizza

Responsable aprueba unificación y reutilización del piloto Pizza. Sustituye decisión de dos aplicaciones y dominios separados. Origen único https://alentopizza.com, mismo paquete com.alentopizza.mobile.customer.pilot y firma existente, candidato 0.1.5-pilot code 6. Roles y autenticación web existentes; no duplicar negocio. Primera fase solo cambia origen, versión, pruebas de origen y CI del piloto. GPS nativo aún no integrado: validar transporte aislado antes de reutilizar servicio Kotlin y API canónica; permisos bajo demanda, detener al desactivar/revocar, conservar GPS web. BRIDGE_TIMEOUT 0.1.4 Pro confirmado físicamente incluso con permisos manuales; causa no confirmada. Pro y dominios anteriores quedan históricos, no retirar hasta inventario y validación; sin cambios main, DNS, DB o EasyPanel en esta fase. CI, firma, DAL raíz y prueba física pendientes; no afirmar APK operativa. Reversión por revert y build superior. Siguiente: verificar CI exacto, asociación raíz y navegación/roles; luego propuesta técnica del puente GPS.

- Identificadores de laboratorio separados de los futuros identificadores definitivos. Sin release, claves privadas, datos personales ni permisos de ubicación/notificaciones/cámara.
- Origen HTTPS de laboratorio fijo, por defecto bloqueado. Exigir DAL para handle_all_urls y use_as_origin antes de abrir TWA; limitar postMessage a origen explícito y comando de prueba exacto. Si falla, no abrir el sitio. No usar bypass de certificados, WebView ni URL arbitraria.
- El ping/pong de laboratorio no verifica identidad ni otorga permisos. La versión, audiencia o paquete nunca sustituyen sesión, roles y controles del servidor.
- Antes de funciones reales: revisar cookies y posibles sesiones compartidas entre TWA; proteger contra navegación/orígenes inesperados y revocación; diseñar tokens de alcance limitado para nativo si son necesarios. Nunca transportar cookies, OTP, secretos, datos financieros o coordenadas por el puente de demostración.
- Mantener rate limiting, idempotencia, auditoría, datos históricos y observabilidad existentes. Reutilizar integraciones y no enviar notificaciones a producción. No usar backups reales para laboratorio sin sanitización y autorización.
- Cualquier GPS operativo requiere revisión de AGENTS.md y API oficial, consentimiento y permisos Android correspondientes. No solicitar ubicación de fondo para publicidad. Wallet y Firebase se estudian aparte.
- Pruebas pendientes: DAL ausente/incorrecto, navegador incompatible, navegación externa, canal perdido, versión desconocida, revocación y aislamiento. Validación de sesión y operaciones privilegiadas queda fuera de la fase de laboratorio.

## Fase 2A aprobada

Se mantiene variante bloqueada y se prepara variante conectada de laboratorio, sitio estático aislado y DAL con certificados del mismo artefacto. El CI debe aprobar antes de instalar o desplegar el sitio. El responsable configura DNS/HTTPS y servicio independiente siguiendo [MOBILE_LAB_DEPLOYMENT](MOBILE_LAB_DEPLOYMENT.md). No hay autenticación ni operaciones reales; el ping/pong no otorga identidad. Estado vigente en MOBILE_CHECKLIST.

## Reconexión 2A.2

El fallo temporal de navegación suspende el canal; no otorga permisos ni invalida necesariamente la sesión del navegador. Canal nuevo solo con sesión activa verificada, origen/target LAB exactos y estado de solicitud; relación DAL negativa y pérdida real de sesión bloquean. Web exige nonce nuevo para cada pong v2 y rechaza puertos ajenos, respuestas antiguas y audiencia discordante. Un ping/pong local nunca acredita red, usuario ni autorización; la pérdida de Internet no permite operaciones offline. Pruebas reales de recuperación y negativas siguen pendientes.
