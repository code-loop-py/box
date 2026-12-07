# API — Membresías y pagos (consumo desde frontend)

**Contrato backend:** [`box-core/specs/memberships/api.md`](../../../box-core/specs/memberships/api.md)

---

## 1. Endpoints consumidos

| Método | Ruta | Rol | Uso |
|--------|------|-----|-----|
| `GET` | `/memberships/me` | Todos | Chip de atleta y vista propia |
| `GET` | `/memberships` | ADMIN | Listado general de la vista administrativa |
| `POST` | `/memberships` | ADMIN | Registrar pago (F7) |
| `PATCH` | `/memberships/:membership_id/status` | ADMIN | Congelar/reactivar/cancelar (F7) |

---

## 2. `GET /memberships/me`

### Response `200`

```ts
type MembershipListResponse = {
  success: true
  data: Array<{
    membership_id: string
    plan_id: string | null
    user_id: string
    plan_name: string
    amount_paid: number
    start_date: string      // YYYY-MM-DD
    end_date: string        // YYYY-MM-DD
    status: 'ACTIVE' | 'EXPIRED' | 'FROZEN' | 'CANCELLED'
    payment_method: 'CASH' | 'TRANSFER' | 'CREDIT_CARD'
    notes: string | null
    created_by: string | null
    created_at: string
  }>
  meta: { page: number; limit: number; total: number; total_pages: number }
}
```

> La respuesta puede ser un único objeto en algunas versiones del contrato; el mapper de `src/api/memberships.ts` normaliza `data` a arreglo antes de pasar a la UI.

### Errores gestionados

| HTTP | `code` | Acción en UI |
|------|--------|--------------|
| 401 | `AUTH_*` | Limpiar sesión y redirect `/login` |
| 403 | `AUTH_USER_INACTIVE` | Mostrar pantalla de cuenta inactiva |
| 429 | `RATE_LIMITED` | Mostrar segundos de `Retry-After` |
| 500 / 503 | `INTERNAL_ERROR` / `SERVICE_UNAVAILABLE` | Card con error + Reintentar |

---

## 3. Reglas de mapeo

| API | UI |
|-----|----|
| `plan_name` | Chip «Libre mensual» y texto principal de la card |
| `amount_paid` | `$6.240.000` |
| `status = ACTIVE` | Badge «Al día» |
| `end_date` | «Vigente hasta el 30/11» o «Vigente hasta hoy» |
| `payment_method` | Etiqueta opcional: `TRANSFER → 'Transferencia'` |
| `meta.total` | Contador de membresías del panel general (F3) |

No se muestran `user_id`, `created_by`, `notes` ni fechas técnicas `created_at`/`updated_at` en la vista de atleta.

---

## 4. Escritura (ADMIN)

`POST /memberships` acepta `Idempotency-Key` y requiere:

```ts
type CreateMembershipRequest = {
  user_id: string          // UUID
  plan_id: string          // UUID de un plan activo
  start_date: string       // YYYY-MM-DD
  end_date: string         // YYYY-MM-DD, ≥ start_date
  payment_method: 'CASH' | 'TRANSFER' | 'CREDIT_CARD'
  notes?: string
}
```

`plan_name` y `amount_paid` son snapshots definidos por el backend a partir del plan activo y la promoción vigente; el cliente no los envía ni puede alterarlos. Ver [`../plans/api.md`](../plans/api.md).

| HTTP | `code` | Acción en UI |
|------|--------|--------------|
| 400 | `VALIDATION_ERROR` | Errores por `field` en el formulario |
| 403 | `AUTH_FORBIDDEN` | Redirect fuera de la vista admin |
| 404 | `USER_NOT_FOUND` / `PLAN_NOT_FOUND` | Error en el selector correspondiente |
| 409 | `IDEMPOTENCY_CONFLICT` | Regenerar key y pedir confirmación |
| 409 | `PLAN_INACTIVE` | Actualizar el catálogo y volver a seleccionar un plan activo |
| 422 | `MEMBERSHIP_INVALID_PERIOD` / `MEMBERSHIP_INVALID_AMOUNT` | Error de formulario |
| 429 | `RATE_LIMITED` | Mostrar `Retry-After` |

`PATCH /memberships/:id/status` acepta `ACTIVE` | `FROZEN` | `CANCELLED`; errores `MEMBERSHIP_INVALID_TRANSITION` y `MEMBERSHIP_NOT_FOUND`. La implementación de ambas acciones está en [`../admin/api.md`](../admin/api.md) (F7); esta spec solo fija el contrato y el mapper.

---

## 5. Métricas de la vista ADMIN

| Card | Origen | Estado |
|------|--------|--------|
| `Membresías vigentes` | Filas con `status === 'ACTIVE'` del filtro actual | Implementado |
| `Membresías vencidas` | Filas con `status === 'EXPIRED'` del filtro actual | Implementado |
| `Pagos registrados` | `meta.total` del filtro actual | Implementado |
| `Total cobrado` | Suma de `amount_paid` de todas las filas del filtro | Implementado |

> La UI recorre `GET /memberships` con `limit=100` para cubrir todas las páginas del filtro. No hay endpoint de agregación ni cambios en el contrato. Ver [`../shared/design-reference.md`](../shared/design-reference.md).

---

## 6. Notas de contrato

- `created_by` es `null` para membresías de seed/migración.
- La moneda no viaja en la respuesta; se define en la capa de presentación (PYG).
- `EXPIRED` solo lo asigna el job diario del backend, nunca la API.
- Todas las lecturas autenticadas usan `cache: 'no-store'`.
