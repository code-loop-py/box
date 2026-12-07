# Plan de implementación — Planes y promociones

**Feature ID:** F8  
**Estado:** en implementación  
**Precondición:** F1, F2 y contratos de `box-core/specs/plans/`

## Archivos previstos

```text
app/(app)/admin/plans/page.tsx
src/api/admin-plans.ts
src/actions/admin.ts
src/types/api.ts
src/lib/nav.ts
src/lib/errors.ts
src/components/features/admin/admin-subnav.tsx
src/components/features/admin/plans-view.tsx
src/components/features/admin/plans-table.tsx
src/components/features/admin/plan-form.tsx
src/components/features/admin/plan-status-action.tsx
src/components/features/admin/delete-plan-button.tsx
src/components/features/admin/plans-skeleton.tsx
src/components/features/admin/register-payment-form.tsx
src/components/features/admin/register-payment-form.spec.tsx
tests/e2e/admin.spec.ts
```

## Tareas

### Contrato y navegación

- [ ] Tipar `Plan`, duración y payloads snake_case.
- [ ] Agregar `/admin/plans` al menú y subnavegación ADMIN sin crear un shell paralelo.
- [ ] Agregar cliente API y acciones CRUD, usando el cliente HTTP común.

### Catálogo

- [ ] Crear listado con búsqueda, filtro de estado, estados loading/empty/error/success y conteo de membresías.
- [ ] Crear modal compartido para alta y edición, preview de precio y validación de promoción.
- [ ] Agregar activación/desactivación y confirmación de borrado únicamente para planes sin membresías.

### Pagos

- [ ] Cargar planes activos desde API en la vista administrativa de membresías.
- [ ] Reemplazar `MEMBERSHIP_PLANS` por los planes del backend.
- [ ] Mostrar automáticamente `final_price` y enviar solo `plan_id` al registrar pago.
- [ ] Mantener fechas, idempotencia, método de pago y snapshots existentes.

### Pruebas y Definition of Done

- [ ] Tests de catálogo/modal, errores de validación, acciones de estado/borrado y precio automático.
- [ ] E2E ADMIN para navegar, crear/editar/desactivar/eliminar y registrar pago con plan dinámico.
- [ ] Accesibilidad del modal y tabla, responsive y cuatro estados.
- [ ] `npm test`, `npm run lint`, `npx tsc --noEmit` y `npm run build`.

