# Alentó Mobile — laboratorio (no producción)

## 2026-12-24 — Integración única aprobada (PR #33)

Se conserva main web 007b32b íntegro y se integra únicamente APK Pizza 0.1.5 (code 6), paquete existente y origen https://alentopizza.com. Se retiran del árbol activo core/customer/staff/proPilot/lab y sus CI; historial recuperable en 11de9ef. GPS nativo no conectado: fuentes Kotlin de referencia en ese SHA, no activar permisos ni puente hasta validar transporte y API. CI previo Android 51658377415 y 51658377419 verde; CI integración pendiente. Restricciones web antiguas se conservan temporalmente hasta revisar consumidores y transición de dominios; no retirar DNS ni EasyPanel. Reversión por revert del merge. Siguiente: CI exacto, limpieza web de dominios y validación física.

## 2026-12-24 — Decisión vigente: APK única Alentó Pizza

Responsable aprueba unificación y reutilización del piloto Pizza. Sustituye decisión de dos aplicaciones y dominios separados. Origen único https://alentopizza.com, mismo paquete com.alentopizza.mobile.customer.pilot y firma existente, candidato 0.1.5-pilot code 6. Roles y autenticación web existentes; no duplicar negocio. Primera fase solo cambia origen, versión, pruebas de origen y CI del piloto. GPS nativo aún no integrado: validar transporte aislado antes de reutilizar servicio Kotlin y API canónica; permisos bajo demanda, detener al desactivar/revocar, conservar GPS web. BRIDGE_TIMEOUT 0.1.4 Pro confirmado físicamente incluso con permisos manuales; causa no confirmada. Pro y dominios anteriores quedan históricos, no retirar hasta inventario y validación; sin cambios main, DNS, DB o EasyPanel en esta fase. CI, firma, DAL raíz y prueba física pendientes; no afirmar APK operativa. Reversión por revert y build superior. Siguiente: verificar CI exacto, asociación raíz y navegación/roles; luego propuesta técnica del puente GPS.

Dos aplicaciones de prueba independientes con Kotlin y AndroidX Browser (TWA). Gradle 8.13, JDK 17, AGP 8.13.2, Kotlin 2.2.21 y SDK 36. IDs temporales `com.alentopizza.mobile.customer.lab` y `com.alentopizza.mobile.staff.lab`; no publicar. Solo debug: no firma de publicación, no deep links ni permisos sensibles. No se modifica la web, Prisma, EasyPanel ni Quality CI.

Desde android/: `gradle :core:testDebugUnitTest :customer:lintDebug :staff:lintDebug :customer:assembleDebug :staff:assembleDebug`. El workflow Android Lab CI es independiente y genera APK debug **con conexión deshabilitada**. No contiene credenciales. No se entrega AAB de producción en esta etapa.

Para la futura prueba real se requiere autorización separada de infraestructura: reservar el origen HTTPS exclusivo mobile-lab.alentopizza.com, servir únicamente los archivos de lab/ con protección de origen y sin redirecciones al sistema real; publicar /.well-known/assetlinks.json con los dos package names de laboratorio y huellas SHA256 reales de los APK usados, relaciones delegate_permission/common.handle_all_urls y delegate_permission/common.use_as_origin. No usar certificados ni credenciales productivas, no deshabilitar la verificación DAL. Compilar explícitamente con -PenableMobileLab=true únicamente después de comprobar el origen. Chrome compatible requerido (postMessage desde Chrome 115). Confirmar que un DAL inválido bloquea la navegación y que el ping/pong funciona para ambos paquetes. La identificación de audiencia es información de prueba, nunca autorización.

Documentación canónica: ../docs/MOBILE_ARCHITECTURE.md y ../docs/ANDROID_RELEASE.md. Referencia oficial: https://developer.chrome.com/docs/android/post-message-twa y https://developer.android.com/build/releases/agp-8-13-0-release-notes.

Continuidad y resultados vigentes: [MOBILE_CHECKLIST](../docs/MOBILE_CHECKLIST.md). El CI #1 falló antes de Gradle; el ajuste de setup-android v4.0.4 requiere verificar el nuevo CI antes de afirmar compilación o APK.

## Fase 2A aprobada

Se mantiene variante bloqueada y se prepara variante conectada de laboratorio, sitio estático aislado y DAL con certificados del mismo artefacto. El CI debe aprobar antes de instalar o desplegar el sitio. El responsable configura DNS/HTTPS y servicio independiente siguiendo [MOBILE_LAB_DEPLOYMENT](../docs/MOBILE_LAB_DEPLOYMENT.md). No hay autenticación ni operaciones reales; el ping/pong no otorga identidad. Estado vigente en MOBILE_CHECKLIST.
