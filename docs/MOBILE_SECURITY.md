# Seguridad Android — Alentó Pizza

Decisión vigente 2026-12-24, aprobada por el responsable: una sola APK Alentó Pizza, origen https://alentopizza.com, desarrollo Android nativo en main, misma interfaz web, sesión, roles, permisos y API. No duplicar negocio. Pro y Clientes como productos separados quedan descontinuados. PR #33 fusionado en 0960954; [Quality CI #557](https://github.com/deswebgroup/alento-app/actions/runs/51660375291) y [Android CI #11](https://github.com/deswebgroup/alento-app/actions/runs/51660375277) aprobados. APK 0.1.5-pilot, code 6, paquete com.alentopizza.mobile.customer.pilot; TWA actual, no GPS nativo integrado. Despliegue iniciado por responsable, no confirmado. Firma y prueba física pendientes. Restricciones web y subdominios antiguos aún presentes; retirar tras inventario, transición y validación. Rama móvil fusionada, eliminación manual pendiente (conector sin operación). Historial técnico en 11de9ef y PR #33; no seguir instrucciones históricas. No modificar producción sin autorización.

## Requisitos de implementación

- Permisos mínimos y contextuales; explicar finalidad antes de solicitar ubicación; no pedir al instalar.
- Transporte restringido a origen HTTPS verificado, comandos versionados y validados; no exponer cookies HttpOnly, secretos ni interfaces a orígenes externos.
- Servidor valida rol, sesión vigente, disponibilidad y credencial GPS limitada y revocable; revisar contrato actual antes de adaptar origen. No duplicar reglas.
- Servicio foreground visible, detener al logout, desactivar o revocar; sin rastreo de clientes ni fuera de disponibilidad. Manejar red, permisos revocados, proceso terminado y coordenadas obsoletas.
- Firma privada fuera de GitHub; verificar DAL y certificado público; no confiar en identificador de paquete como credencial.
- Probar acceso cruzado, sesión única, revocación, permisos denegados, GPS web, concurrencia y protección de datos. Revisar políticas Google Play antes de publicar.
