# Diseño — Gestión de usuarios: editar y eliminar

**Fecha:** 2026-12-01
**Referencia visual:** [`Captura de pantalla 2026-12-01 114022.png`](./Captura%20de%20pantalla%202026-12-01%20114022.png)
**Pantalla:** `/admin/users` (F7 · Administración)
**Estado:** implementado en `box-core` (`PATCH`/`DELETE /users/:id` + e2e) y en `box` (columna «Acciones», diálogos de edición y baja).

---

## 1. Qué muestra la referencia

La captura confirma la estructura actual de «Gestión de usuarios»:

| Elemento | Interpretación |
|----------|----------------|
| `El motor del box.` | Subtítulo de la pantalla (ya implementado). |
| `+ Nuevo usuario` | Alta desde `POST /users/register` (ya implementado como `+ Nuevo`). |
| `156 Todos`, `148 Atletas`, `6 Entrenadores`, `2 Administradores` | Métricas desde `GET /users?limit=1` con y sin filtro `role`. |
| `Buscar por nombre o correo` | Filtro `q` server-side (ya implementado). |
| Columnas `Usuario`, `Email`, `Rol`, `Alta` | Sin columna `Estado`: los inactivos no se listan. |
| `Editar` y `Eliminar` en cada fila | **Implementado**: columna `Acciones` al final de la tabla. |
| `Siguiente` | Paginación con `meta.total_pages` (ya implementada). |

> La captura repite `Editar` / `Eliminar` como texto en cada fila. Se mantiene texto + icono (no solo icono) para accesibilidad y para coincidir con la referencia.

---

## 2. Cambios de UI

### 2.1 Columna de acciones

Se agrega una última columna `Acciones` en `user-table.tsx`:

```text
Usuario | Email | Rol | Alta | Acciones
Sofía Ríos | sofia@... | Atleta | Hoy, 09:12 | [Editar] [Eliminar]
```

- La tabla pide `is_active=true`; los usuarios dados de baja no aparecen en la app.
- `Editar` abre un diálogo de edición precargado con la fila.
- `Eliminar` abre un diálogo de confirmación; **nunca** ejecuta la acción directamente.
- Ambos botones quedan deshabilitados mientras la petición está en curso (`aria-busy`).
- En < 768 px la tabla sigue con scroll horizontal y los botones se apilan dentro de la celda.

### 2.2 Diálogo «Editar usuario»

- `role="dialog"`, `aria-modal="true"`, título `Editar usuario`, foco inicial en `Nombre completo`, cierre con `Escape` y con `Cancelar`.
- Campos:

| Campo | Origen | Regla |
|-------|--------|-------|
| `full_name` | `UserResponseDto.full_name` | 2–150 chars, requerido |
| `email` | `UserResponseDto.email` | **Solo lectura en v1** (ver §6) |
| `phone` | `UserResponseDto.phone` | E.164 o 7–15 dígitos, opcional |
| `emergency_contact` | `UserResponseDto.emergency_contact` | 2–150 chars, opcional |
| `role` | `UserResponseDto.role` | `ATHLETE` · `COACH` · `ADMIN`; solo ADMIN |

El estado no se edita en este diálogo: la baja se ejecuta desde `Eliminar`.

- `password` **no** se edita aquí (ver §7).
- No se adjunta un token expirado: si la sesión del admin venció, se renueva o se muestra el error de sesión antes de enviar (misma salvedad que RN-FE-ADM-31).
- Tras `200`, se cierra el diálogo, se muestra confirmación y se refresca el listado conservando `page`, `q`, `role` y `sort` de la URL.

### 2.3 Diálogo «Eliminar usuario»

- Reutiliza `confirm-dialog.tsx`.
- Título: `Eliminar usuario`.
- Cuerpo: `¿Eliminar a <full_name> (<email>)? El usuario quedará inactivo y no podrá iniciar sesión. Sus reservas y membresías se conservan.`
- Botones: `Cancelar` (por defecto, cierra sin efecto) y `Eliminar` (confirmación).
- La palabra «Eliminar» se conserva por fidelidad al diseño, pero la implementación es una **baja lógica** (`is_active = false`), no un borrado físico: `users` tiene FK en cascada desde `memberships` y `bookings` (ver `box-core/specs/shared/data-model.md`), así que un `DELETE` físico destruiría historial.

### 2.4 Estados y feedback

| Estado | Comportamiento |
|--------|----------------|
| Carga inicial | Skeleton de tabla; sin botones de acción hasta tener datos. |
| Guardando / eliminando | Diálogo con spinner, botones deshabilitados, sin cerrar ante error. |
| Éxito | Mensaje `role="status"`: «Usuario actualizado» / «Usuario eliminado»; `router.refresh()`. |
| Error | Mensaje `role="alert"` con `error.code` + `request_id` y botón `Reintentar`; el diálogo sigue abierto con los valores escritos. |
| Vacío / 403 / 500 | Los estados existentes de F7 no cambian. |

---

## 3. Contrato backend (implementado en `box-core`)

`box-core` expone `PATCH /users/:id` y `DELETE /users/:id` además de `POST /users/register`, `GET /users` y `GET /users/:id` (`specs/users/api.md`).

### 3.1 `PATCH /users/:user_id` — ADMIN

Request (todos los campos opcionales; al menos uno requerido):

```ts
type UpdateUserRequest = {
  full_name?: string       // 2–150, trim
  phone?: string | null    // E.164 o 7–15 dígitos; null limpia el valor
  emergency_contact?: string | null
  role?: 'ATHLETE' | 'COACH' | 'ADMIN'
}
```

Response `200`: el mismo `UserResponseDto` de `GET /users/:id`.

Errores:

| HTTP | `code` | UI |
|------|--------|----|
| 400 | `VALIDATION_ERROR` | Marca `error.details[].field`; mantiene el diálogo abierto |
| 401 | `AUTH_*` | Renovar sesión / redirect `/login` |
| 403 | `AUTH_FORBIDDEN`, `USER_ROLE_NOT_ALLOWED` | «Acceso restringido» |
| 404 | `USER_NOT_FOUND` | Cerrar diálogo y refrescar tabla |
| 409 | `USER_LAST_ADMIN` | No permite quitar el último ADMIN |
| 422 | `USER_SELF_ROLE_CHANGE` / `USER_SELF_DEACTIVATE` | Un ADMIN no cambia su propio rol ni se desactiva; la UI no envía `is_active` al editar |
| 429 | `RATE_LIMITED` | Respetar `Retry-After` |
| 500 / 503 | `INTERNAL_ERROR` / `SERVICE_UNAVAILABLE` | Error con `request_id` |

### 3.2 `DELETE /users/:user_id` — ADMIN

- Baja lógica: `UPDATE users SET is_active = false WHERE user_id = :id`.
- Response `200` con `{ success: true, data: { user_id, is_active: false } }` o `204` (confirmar con el backend; el envelope del proyecto favorece `200`).
- Errores: `VALIDATION_ERROR` (UUID inválido), `AUTH_*`, `AUTH_FORBIDDEN`, `USER_NOT_FOUND`, `USER_SELF_DELETE`, `RATE_LIMITED`, `INTERNAL_ERROR`.
- Si el backend no quiere exponer `DELETE`, la alternativa equivalente es llamar `PATCH /users/:id` con `{ is_active: false }`; el botón visible seguirá diciendo «Eliminar».

### 3.3 Reglas de seguridad compartidas

- Un ADMIN no puede desactivarse ni eliminarse a sí mismo (`USER_SELF_*`).
- No se puede desactivar al último ADMIN activo (`USER_LAST_ADMIN`).
- Cambiar `role` a `ADMIN` sigue siendo ADMIN-only y auditado por `request_id`.
- `email` y `password` quedan fuera de esta versión.

---

## 4. Implementación en el frontend

Los cambios ya están aplicados en `box`; este es el mapa de archivos:

| Archivo | Cambio |
|---------|--------|
| `src/api/admin-users.ts` | Agregar `updateUser(id, body)` y `deleteUser(id)` vía `apiRequest` con token de sesión. |
| `src/components/features/admin/user-table.tsx` | Nueva columna `Acciones`; recibe callbacks o `user_id` del sesión para deshabilitar acciones propias. |
| `src/components/features/admin/edit-user-trigger.tsx` | Botón que abre el diálogo (patrón de `create-user-trigger.tsx`). |
| `src/components/features/admin/edit-user-form.tsx` | Formulario controlado + validación + mapeo de `ApiError` (patrón de `create-user-form.tsx`). |
| `src/components/features/admin/delete-user-button.tsx` | Confirmación con `confirm-dialog.tsx`. |
| `app/(app)/admin/users/page.tsx` | Pasa `currentUserId` al cliente para la regla de auto-eliminación. |
| `specs/admin/spec.md` y `specs/admin/api.md` | Actualizar fuera de alcance y matriz de endpoints cuando el backend confirme los contratos. |

Reglas de cliente (coherentes con `specs/admin/api.md`):

1. Toda escritura usa el cliente HTTP único con `Authorization: Bearer`.
2. Ningún componente llama a `fetch` directo.
3. Se compara `error.code`, nunca el texto de `message`; `request_id` se muestra siempre en errores.
4. Tras éxito basta `router.refresh()` (no hay caché persistente).
5. Las acciones destructivas no se reintentan automáticamente.

---

## 5. Criterios de aceptación

```gherkin
Escenario: Editar un usuario desde el listado
  Dado un ADMIN autenticado en /admin/users
  Cuando hace clic en "Editar" en la fila de Sofía Ríos
  Entonces se abre un diálogo con nombre, teléfono, contacto de emergencia, rol y estado precargados
  Y el campo email es de solo lectura
  Cuando guarda un cambio válido
  Entonces se envía PATCH /users/:user_id
  Y se muestra "Usuario actualizado"
  Y el listado se refresca conservando la página y los filtros

Escenario: Error de validación al editar
  Dado el diálogo de edición abierto
  Cuando envía un full_name de 1 carácter
  Entonces ve VALIDATION_ERROR con el campo full_name
  Y el diálogo permanece abierto con los valores escritos

Escenario: Eliminar usuario con confirmación
  Dado un ADMIN en /admin/users
  Cuando hace clic en "Eliminar" en una fila
  Entonces ve el diálogo con el nombre y email del usuario y el aviso de baja lógica
  Cuando confirma
  Entonces se envía DELETE /users/:user_id (o PATCH is_active=false)
  Y ve "Usuario eliminado"
  Y la fila pasa a "Inactivo" tras refrescar

Escenario: Cancelar la eliminación
  Dado el diálogo de confirmación abierto
  Cuando hace clic en "Cancelar" o pulsa Escape
  Entonces no se envía ninguna petición
  Y el usuario sigue "Activo"

Escenario: El ADMIN no puede eliminarse a sí mismo
  Dado que la fila corresponde al usuario de la sesión
  Cuando hace clic en "Eliminar"
  Entonces el diálogo muestra "No podés eliminar tu propia cuenta"
  Y no ofrece la acción destructiva
  Y la tabla no muestra leyendas estáticas por fila

Escenario: Un ADMIN no se desactiva ni cambia su propio rol
  Dado un ADMIN autenticado en /admin/users
  Cuando intenta desactivarse o cambiar su propio rol
  Entonces ve USER_SELF_DEACTIVATE o USER_SELF_ROLE_CHANGE
  Y su rol y estado no cambian

Escenario: Error 403 al editar
  Dado un token sin rol ADMIN
  Cuando navega a /admin/users
  Entonces ve "Acceso restringido"
  Y no se muestran los botones Editar/Eliminar
```

---

## 6. Decisiones confirmadas

| Punto | Decisión |
|-------|----------|
| `email` editable | Solo lectura en v1 |
| Baja del usuario | `is_active = false`; no se borra la fila para conservar reservas y membresías |
| Verbo para baja | `DELETE /users/:id` |
| Etiqueta del botón | `Eliminar`, según el diseño |
| Visibilidad tras baja | El listado y las métricas filtran `is_active=true`; sin columna `Estado` |

---

## 7. Fuera de alcance

- Cambio de contraseña, recuperación y verificación de email.
- Borrado físico de usuarios y de su historial.
- Edición de `created_at`, `user_id` ni auditoría interna.
- Acciones masivas, exportación CSV ni importación.
- Alta de usuarios: ya cubierta por `+ Nuevo` / `POST /users/register`.

> Este diseño deja sin vigencia el punto «Edición de usuarios, baja lógica de usuarios» de `specs/admin/spec.md` §7 una vez que `box-core` confirme e implemente los endpoints de la sección 3.
