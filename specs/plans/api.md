# API — Planes y promociones (consumo frontend)

**Contrato fuente:** [`box-core/specs/plans/api.md`](../../../box-core/specs/plans/api.md)  
**Base URL:** `/api/v1`  
**Autenticación:** Bearer; CRUD y listado completo requieren ADMIN. `GET /plans/available` está disponible para ATHLETE y COACH.

## Lecturas

`GET /plans` acepta `page`, `limit` (1–100), `q` (nombre/beneficios) e `is_active` (`true`/`false`). Devuelve `Plan[]` y `meta`. `promotion_active`, `discount_amount` y `final_price` son calculados por el backend para «hoy» en `America/Asuncion`.

`GET /plans/available` acepta `page` y `limit` (1–100), y devuelve solo planes activos para el portal atleta. No permite consultar planes inactivos ni aplicar otros filtros.

## Escrituras

- `POST /plans`: crea un plan activo con nombre, beneficios opcionales, duración, precio base y promoción opcional.
- `PATCH /plans/:plan_id`: edición parcial; `is_active` permite activar/desactivar. Los tres campos de promoción se envían juntos; los tres en `null` quitan la promoción.
- `DELETE /plans/:plan_id`: elimina solo si no existen membresías asociadas.

Los campos JSON son `snake_case`; las lecturas autenticadas no se cachean.

## Integración con «Registrar pago»

El frontend consulta `GET /plans?is_active=true&limit=100`. Al seleccionar un plan muestra su `final_price`; la solicitud a `POST /memberships` envía `plan_id` junto con atleta, fechas y método de pago. No envía `plan_name` ni `amount_paid`: son determinados en backend desde el plan activo. La respuesta de membresía devuelve el nombre e importe históricos persistidos.

Errores relevantes: `VALIDATION_ERROR`, `AUTH_*`, `AUTH_FORBIDDEN`, `PLAN_NOT_FOUND`, `PLAN_INACTIVE`, `PLAN_NAME_TAKEN`, `PLAN_IN_USE`, `PLAN_INVALID_PROMOTION`, `RATE_LIMITED`, `INTERNAL_ERROR`.

