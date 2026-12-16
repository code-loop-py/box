# API — Inicio del portal atleta y solicitudes de plan

**Base URL:** `/api/v1`  
**Envelope:** [`../shared/conventions.md`](../shared/conventions.md)  
**Contrato fuente:** `box-core/specs/plans/api.md` y `box-core/specs/plan-requests/api.md`

## Catálogo de planes disponibles

### `GET /plans/available`

Bearer requerido; roles `ATHLETE` y `COACH`. Devuelve solo planes activos, ordenados por nombre, con `meta`. No acepta filtros que permitan consultar planes inactivos. La API calcula `promotion_active`, `discount_amount` y `final_price` con la fecha vigente en `America/Asuncion`.

La respuesta comparte el modelo `Plan` del frontend. La vista solo muestra nombre, beneficios, duración, precio y promoción.

## Solicitudes

### `POST /plan-requests`

Bearer requerido; roles `ATHLETE` y `COACH`. El cliente envía solo el plan seleccionado:

```json
{ "plan_id": "uuid-v4" }
```

Envía además una cabecera `Idempotency-Key` UUID. `user_id`, `plan_name` y `requested_amount` se derivan en el servidor; el importe es `final_price` recalculado desde el plan activo.

Respuesta `201`:

```json
{
  "request_id": "uuid-v4",
  "user_id": "uuid-v4",
  "plan_id": "uuid-v4",
  "plan_name": "Mensual",
  "requested_amount": 140000,
  "status": "PENDING",
  "created_at": "2026-12-13T15:00:00.000Z"
}
```

Una repetición con la misma clave y el mismo cuerpo devuelve la respuesta original. Una clave reutilizada con otro cuerpo responde `409 IDEMPOTENCY_CONFLICT`.

### `GET /plan-requests/me`

Bearer requerido; roles `ATHLETE` y `COACH`. Devuelve únicamente las solicitudes propias, ordenadas por `created_at DESC`, con `meta`. El usuario se determina por JWT; no se acepta `user_id` como query.

### `GET /plan-requests`

Bearer requerido; solo `ADMIN`. Lista solicitudes para seguimiento operativo, ordenadas por `created_at DESC`, con `meta`.

## Errores

| HTTP | Código | Condición |
|---|---|---|
| 400 | `VALIDATION_ERROR` | `plan_id` inválido o query inválida |
| 401 | `AUTH_*` | Token faltante, inválido o expirado |
| 403 | `AUTH_FORBIDDEN` | Rol sin acceso |
| 404 | `PLAN_NOT_FOUND` | El plan no existe |
| 409 | `PLAN_INACTIVE` | El plan dejó de estar activo antes del envío |
| 409 | `IDEMPOTENCY_CONFLICT` | La clave ya se usó con otro cuerpo |
| 429 | `RATE_LIMITED` | Límite de requests |
| 500 | `INTERNAL_ERROR` | Error inesperado |

Una solicitud `PENDING` no equivale a pago ni a membresía. La aprobación, rechazo y registro del pago se mantienen en el flujo administrativo existente.
