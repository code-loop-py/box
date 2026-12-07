# Feature: Planes y promociones

**Feature ID:** F8  
**Ruta:** `/admin/plans`  
**Requisitos:** RF-FE-11  
**Depende de:** F1, F2, F4 y `box-core` `plans` / `memberships`  
**Referencia visual:** [`../../references/Captura de pantalla 2026-12-05 153802.png`](../../references/Captura%20de%20pantalla%202026-12-05%20153802.png)

---

## 1. Objetivo y alcance

Permitir que ADMIN administre el catálogo de planes y su promoción vigente. El catálogo alimenta el selector de Plan de «Registrar pago»; el importe se muestra automáticamente y el backend vuelve a calcularlo al crear la membresía.

La pantalla sigue la referencia: búsqueda, filtro de estado y tabla con plan/duración, precio final, promoción y acciones. Crear y editar se realizan en un modal reutilizando el estándar del sistema.

Incluye alta, edición, activación/desactivación y eliminación segura de planes sin membresías. No incluye cobro online, varios medios de moneda, créditos por clase ni aplicación de duración para calcular las fechas del pago.

## 2. Datos y reglas

```ts
type PlanDuration = 'DAILY' | 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY'

type Plan = {
  plan_id: string
  name: string
  benefits: string | null
  duration: PlanDuration
  duration_days: number
  base_price: number
  promotion_name: string | null
  discount_percentage: number | null
  promotion_valid_until: string | null
  promotion_active: boolean
  discount_amount: number
  final_price: number
  is_active: boolean
  membership_count: number
}
```

| Duración | Días mostrados |
|----------|----------------|
| `DAILY` | 1 |
| `WEEKLY` | 7 |
| `BIWEEKLY` | 15 |
| `MONTHLY` | 30 |

- Nombre único, sin distinguir mayúsculas/minúsculas.
- Precio base mayor a cero y hasta 1.000.000; promoción opcional de 0,01–99,99% para mantener positivo el importe cobrado.
- La promoción requiere nombre, porcentaje y fecha de vencimiento. Se aplica hasta esa fecha inclusive, según `America/Asuncion`; al vencer, el precio final vuelve al precio base.
- `final_price` redondea a dos decimales en backend; la UI lo presenta según la convención monetaria existente.
- Los cambios del plan solo afectan nuevos pagos. Cada membresía guarda el `plan_name` y `amount_paid` cobrados como snapshot.
- Solo los planes activos aparecen en «Registrar pago». La UI muestra `final_price` del backend y el POST envía `plan_id`; el servidor valida estado y vuelve a calcular el precio.
- Un plan con membresías no se elimina: se desactiva. Un plan inactivo no puede asignarse.

## 3. Experiencia y estados

- Título: «Planes y promociones». Subtítulo: «Definí qué ofrecés, cuánto cuesta y qué beneficios incluye cada plan.»
- El modal de alta/edición contiene nombre, beneficios, duración, precio base y controles de promoción. La activación se gestiona desde la acción de estado de la tabla.
- El preview del modal muestra precio base, descuento y precio final estimado; el backend sigue siendo autoritativo.
- La tabla permite buscar por nombre/beneficios y filtrar todos/activos/inactivos.
- Acciones: editar; desactivar o activar; eliminar solo si no hay membresías asociadas. El borrado pide confirmación.
- Carga, vacío, error con `request_id` y reintento, y catálogo cargado.
- Los formularios y confirmaciones usan los componentes modales existentes, errores por `error.code`, labels accesibles y controles deshabilitados durante la petición.

## 4. Criterios de aceptación

```gherkin
Escenario: Crear un plan con promoción
  Dado un ADMIN en /admin/plans
  Cuando crea "Mensual libre", duración mensual, precio base 140000 y descuento 10%
  Entonces el plan aparece activo con precio final 126000

Escenario: El selector de pago usa el catálogo vigente
  Dado un ADMIN que registra un pago
  Cuando abre el selector Plan
  Entonces solo ve planes activos
  Y al seleccionar uno, Importe muestra su precio final calculado
  Y el POST envía plan_id, sin confiar en precio o nombre enviados por el cliente

Escenario: Promoción vencida
  Dado un plan cuya promoción venció en America/Asuncion
  Cuando se lista el catálogo o se registra un pago
  Entonces el precio final es el precio base

Escenario: Conservar historial al editar
  Dado un plan con membresías existentes
  Cuando se modifica su nombre o precio
  Entonces las membresías existentes conservan el nombre y el importe originales

Escenario: No eliminar un plan utilizado
  Dado un plan asociado a una membresía
  Cuando ADMIN intenta eliminarlo
  Entonces la API responde PLAN_IN_USE
  Y la UI ofrece desactivarlo en lugar de eliminarlo
```

