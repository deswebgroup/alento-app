# Alentó Mobile — checklist maestro y punto de reanudación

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
- [x] Aplicar ajuste al workflow por fallo de SDK (resultado pendiente).
- [ ] Confirmar preparación SDK y compilación Kotlin.
- [ ] Confirmar pruebas unitarias y lint de ambos paquetes.
- [ ] Verificar artefacto con ambos APK debug.
- [ ] Instalar ambos APK en dispositivos reales y verificar bloqueo predeterminado.

## Fase 2 — integración segura
- [ ] Aprobar y configurar entorno HTTPS aislado, sin datos reales ni integraciones productivas.
- [ ] Verificar Digital Asset Links y certificados exactos de los APK de prueba.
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

Consultar Android Lab CI del commit correctivo. Si falla, leer primer job/paso causal, documentar y proponer ajuste acotado; no desactivar controles. Si pasa, verificar ambos APK y preparar instalación de laboratorio sin conexión. No activar origen HTTPS ni producción. Reversión: revertir commit de workflow/documentación en rama experimental, sin datos; main documental se revierte independientemente si es necesario.
