# Plan de implementación — Panel general

**Feature ID:** F3
**Estado:** completo
**Estimación:** 0,5 día
**Precondición:** F1, F2 y Fase 0 (cliente API, formateo, guard de rol)

---

## 1. Archivos a crear

```
app/(app)/page.tsx
src/api/dashboard.ts
src/components/features/dashboard/panel-header.tsx
src/components/features/dashboard/metric-card.tsx
src/components/features/dashboard/next-wods-card.tsx
src/lib/dashboard-view.ts
src/lib/dashboard-view.spec.ts
tests/e2e/panel-general.spec.ts
```

> `loading.tsx` y `error.tsx` del grupo `(app)` los crea F2 y se heredan aquí; F3 no los duplica. Tampoco crea un grupo `(admin)`: ese segmento lo usa F7 en `app/(app)/admin/`.

---

## 2. Tareas

### 2.1 Datos

- [x] `src/api/dashboard.ts`: `getPanelMetrics()` con `Promise.allSettled` para `/users`, `/memberships` y `/wods`.
- [x] Leer `meta.total`, nunca `data.length`, para los contadores.
- [x] `src/lib/dashboard-view.ts`: `toPanelGeneralView()` con `null` para métricas sin fuente.
- [x] No crear tarjetas para `86`, `72%`, `76%` ni `10:12` hasta confirmar su significado.

### 2.2 UI y guard

- [x] `app/(app)/page.tsx`: ADMIN ve el panel; ATHLETE/COACH son redirigidos a `/inicio` (F9).
- [x] `PanelHeader` con «Panel general administrativo», «BOX» y «Todo listo para un día más fuerte.».
- [x] `MetricCard` con `tabular-nums`, soporte de `null` (ocultar) y estado de error local.
- [x] `NextWodsCard` con hora en `America/Asuncion` y hasta 5 turnos ordenados.
- [x] `401` redirige a `/login?next=/`; `403` muestra «Acceso restringido».
- [x] El enlace «Panel general» del menú F2 apunta a `/` y no genera un dashboard duplicado.

### 2.3 Estados y responsive

- [x] Usar el `Suspense`/boundary heredado de F2; además, cada métrica con su propio boundary local.
- [x] Grid de 4 columnas en desktop, 2 en tablet y apilado en móvil.
- [x] Contraste AA verificado en texto sobre superficies oscuras.

---

## 3. Pruebas

- [x] `toPanelGeneralView()` usa `meta.total` con `limit=1`.
- [x] Métricas sin fuente devuelven `null` y no generan tarjeta.
- [x] Formato de `$6.240.000` con `es-PY`/PYG.
- [x] Horarios convertidos a `America/Asuncion` (`18:00Z` → `15:00` local, según caso).
- [x] E2E: ADMIN ve «Panel general administrativo» y los contadores en `/`.
- [x] Unit test: un ATHLETE que abre `/` es enviado al inicio del portal `/inicio` (F9).
- [x] E2E: fallo de `/memberships` no rompe el resto del panel.

---

## 4. Definition of Done

- [x] Copy exacto del diseño en encabezado y subtítulo.
- [x] Contadores derivados de `meta.total`.
- [x] Métricas no confirmadas ausentes del DOM.
- [x] Guard de rol en servidor + redirect para atletas y coaches.
- [x] Cuatro estados por tarjeta (loading/empty/error/success).
- [x] Sin grupo `(admin)` ni ruta `/admin` duplicada con F7.
- [x] `npm run lint` y `npm run build` en verde.

---

## 5. Riesgos

| Riesgo | Mitigación |
|--------|------------|
| `$6.240.000` no es una suma computable con la API paginada | Marcar como hipótesis; no cablear hasta confirmar |
| `GET /wods` no trae `coach_full_name` | Ocultar el nombre o resolver con `/users/:id` solo para ADMIN |
| Métricas sin endpoint se inventen por presión del diseño | Regla RN-FE-DASH-04: omitir del DOM, nunca estimar |
| F2 y F3 resuelvan `/` con contenidos distintos | Una sola página `app/(app)/page.tsx` con ramificación por rol |
