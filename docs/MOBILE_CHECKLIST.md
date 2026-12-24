# Alentó Pizza — checklist maestro Android nativo

Decisión vigente 2026-12-24, aprobada por el responsable: una sola APK Alentó Pizza, origen https://alentopizza.com, desarrollo Android nativo en main, misma interfaz web, sesión, roles, permisos y API. No duplicar negocio. Pro y Clientes como productos separados quedan descontinuados. PR #33 fusionado en 0960954; [Quality CI #557](https://github.com/deswebgroup/alento-app/actions/runs/51660375291) y [Android CI #11](https://github.com/deswebgroup/alento-app/actions/runs/51660375277) aprobados. APK 0.1.5-pilot, code 6, paquete com.alentopizza.mobile.customer.pilot; TWA actual, no GPS nativo integrado. Despliegue iniciado por responsable, no confirmado. Firma y prueba física pendientes. Restricciones web y subdominios antiguos aún presentes; retirar tras inventario, transición y validación. Rama móvil fusionada, eliminación manual pendiente (conector sin operación). Historial técnico en 11de9ef y PR #33; no seguir instrucciones históricas. No modificar producción sin autorización.

## Estado y orden de trabajo

- [x] Unificar APK y dominio objetivo.
- [x] Integrar main y retirar módulos Android experimentales.
- [x] CI web y Android del merge.
- [ ] Eliminar rama móvil fusionada.
- [ ] Confirmar despliegue y DAL raíz, firma, actualización APK y acceso por roles.
- [ ] Inventariar y retirar restricciones por host y subdominios antiguos; preservar sesiones y consumidores.
- [ ] Proponer y validar transporte web–Android aislado; TWA no es compromiso definitivo.
- [ ] Integrar GPS Kotlin con botón Activo y API existentes; permiso preciso bajo demanda, servicio foreground con notificación y credencial revocable.
- [ ] Validar primera coordenada, pantalla apagada, red, batería, revocación, logout, desactivación y GPS web.
- [ ] Revisar requisitos Google Play, privacidad, firma y publicación.

Cada etapa: analizar, propuesta visual/técnica, aprobación, implementar, probar, documentar, entregar y validar producción. Revisar SHA y CI exactos. No crear pedidos ni notificaciones reales sin autorización. Siguiente acción: confirmar despliegue y APK, revisar dependencias de dominios y proponer transporte nativo. Reversión documental por revert; cambios funcionales requieren plan propio.
