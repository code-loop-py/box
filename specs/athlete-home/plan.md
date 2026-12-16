# Plan de implementación — Inicio del portal atleta

**Feature ID:** F9  
**Estado:** en validación  
**Precondición:** contratos de catálogo y solicitudes definidos en `box-core/specs/`

## Archivos previstos

```text
app/(app)/inicio/page.tsx
src/api/plans.ts
src/api/plan-requests.ts
src/types/api.ts
src/lib/nav.ts
src/components/features/athlete-home/athlete-home-view.tsx
src/components/features/athlete-home/plan-card.tsx
src/components/features/athlete-home/plan-request-modal.tsx
src/components/features/athlete-home/athlete-home-view.spec.tsx
```

## Tareas

### Contrato y navegación

- [x] Tipar el catálogo y la solicitud pendiente.
- [x] Agregar cliente API para consultar catálogo/solicitudes y crear la solicitud con `Idempotency-Key`.
- [x] Agregar `/inicio` para ATHLETE/COACH y dirigir allí a usuarios no ADMIN desde `/`.
- [x] Agregar «Inicio» a la navegación del portal y su título de encabezado.

### Inicio y solicitud

- [x] Cargar catálogo activo, membresía propia y solicitudes propias con estados de carga, vacío, error y éxito.
- [x] Mostrar saludo, estado de membresía, promociones y tarjetas responsive.
- [x] Abrir modal de confirmación desde Solicitar plan».
- [x] Enviar solicitud solo al confirmar; mostrar estado `PENDING` y bloquear duplicados del mismo plan.
- [x] Mostrar errores con código/request id y permitir reintentar con la misma clave de idempotencia.

### Pruebas y Definition of Done

- [x] Tests de catálogo vacío, promoción, solicitud exitosa, pendiente y fallo/reintento de envío.
- [x] Agregar prueba API que verifica que crear una solicitud no crea membresía.
- [x] Verificar navegación ATHLETE/COACH y que ADMIN conserva su panel en `/`.
- [x] Accesibilidad de modal y controles, responsive y estados completos.
- [x] `npm run lint`, `npx tsc --noEmit` (incluido en build) y `npm run build`.
- [ ] `npm test` completo: queda un fallo previo en `FilterDate` (`filters.spec.tsx`); el resto de suites pasa.
