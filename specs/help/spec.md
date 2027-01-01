# Feature: Centro de ayuda — Manual de usuario y Preguntas frecuentes

**Feature ID:** F10  
**Ruta:** `/ayuda`  
**Actores:** Público (sin sesión), `ATHLETE`, `COACH`, `ADMIN`  
**Depende de:** F1, F2, F4, F5, F6, F7, F8, F9 (documenta sus flujos; no depende de endpoints de `box-core`)

---

## 1. Objetivo y alcance

Proveer una página estática de **Centro de ayuda** dentro de `box` en `/ayuda` que reúna en un único lugar:

1. **Manual de usuario** estructurado por perfil operativo (**Primer ingreso**, **Atletas**, **Administración** y **Entrenadores**), alineado con los flujos reales de `box` y `box-core`.
2. **Preguntas frecuentes (FAQ)** categorizadas, con búsqueda instantánea en cliente y acordeón accesible, cubriendo dudas de activación, membresías, reservas, lista de espera, operación administrativa y mensajes de error habituales.

La página es **pública y 100 % estática** (generada en `next build`), de modo que cualquier persona puede consultarla incluso antes de activar su cuenta o iniciar sesión, y sigue disponible aunque la API esté en mantenimiento.

---

## 2. Reglas de negocio

- `/ayuda` es una ruta **pública**: `proxy.ts` no redirige a `/login` cuando falta la cookie `box_session`.
- La página **no realiza llamadas HTTP a `box-core`** ni requiere `SessionProvider`.
- El contenido refleja exclusivamente el comportamiento vigente de `box` y `box-core` (zona horaria `America/Asuncion`, invitación por WhatsApp, política de contraseñas de 10–72 caracteres, solicitudes de plan `PENDING`, cupos y lista de espera con promoción automática, baja lógica de usuarios y recordatorios automáticos de cuota a 5/2/0 días).
- Se soportan enlaces directos por sección mediante query param `?seccion=` (`acceso`, `atletas`, `admin`, `coach`, `faq`). Un valor desconocido o ausente cae de forma segura a `acceso`.
- El encabezado muestra un botón de retorno contextual:
  - Si existe cookie `box_session` legible en el navegador (`getClientToken()`), ofrece **Volver al portal** (`/`).
  - Si no existe sesión, ofrece **Ingresar** (`/login`).
- En la sección **Preguntas frecuentes**, la búsqueda normaliza mayúsculas/minúsculas y tildes (`á` = `a`, `ñ` preservada) y filtra en simultáneo sobre pregunta, respuesta y palabras clave.
- Existen accesos visibles hacia `/ayuda` desde:
  - `/login` («¿Necesitás ayuda para ingresar?» → `/ayuda?seccion=acceso`).
  - `/activar-cuenta/[token]` («Ver guía de activación y preguntas frecuentes» → `/ayuda?seccion=faq`).
  - Sidebar del portal autenticado («Centro de ayuda» → `/ayuda`).
  - Menú de usuario del encabezado («Ayuda y preguntas frecuentes» → `/ayuda`).

---

## 3. Estructura de contenido

### 3.1. Secciones del Manual de usuario

| Tab (`seccion`) | Título visible | Contenido cubierto |
|---|---|---|
| `acceso` | **Primer ingreso** | Activación desde link de WhatsApp (`/activar-cuenta/...`), vigencia de 7 días y un solo uso, requisitos de contraseña (10–72 caracteres, letra + número, distinta al email/nombre, no común), inicio/cierre de sesión, límite de 5 intentos/min e instalación de acceso directo en iPhone (Safari) y Android (Chrome). |
| `atletas` | **Atletas** | Portal `/inicio` y solicitud de planes (`PENDING`), consulta de cuota y recordatorios por email (`/memberships`, avisos a 5/2/0 días con datos de transferencia y WhatsApp), explorar y reservar clases (`/classes`, confirmada vs lista de espera `#N`), mis reservas y cancelaciones con promoción automática (`/bookings`). |
| `admin` | **Administración** | Panel general (`/`), alta de usuarios con invitación WhatsApp, edición y baja lógica (`/admin/users`), catálogo de planes y promociones con los 3 campos obligatorios (`/admin/plans`), confirmación de solicitudes pendientes, cobro manual y cambio de estado de membresías (`/admin/memberships`), agenda semanal, roster y cancelación de turnos (`/admin/schedule`). |
| `coach` | **Entrenadores** | Gestión de agenda de turnos asignados, consulta de asistentes/lista de espera y regla de membresía activa si reserva como atleta. |
| `faq` | **Preguntas frecuentes** | Catálogo buscable y filtrable por categoría (20 preguntas base). |

### 3.2. Catálogo de Preguntas frecuentes (FAQ)

#### Categoría: `acceso` — Acceso y cuenta
1. **¿Cómo creo mi contraseña por primera vez?** — Explicación del enlace personal enviado por WhatsApp (`/activar-cuenta/...`) y autologin al finalizar.
2. **¿Qué requisitos debe cumplir mi contraseña?** — 10 a 72 caracteres, al menos una letra y un número, distinta al email y nombre completo, y no pertenecer a contraseñas comunes.
3. **El enlace de WhatsApp dice que venció o no es válido, ¿qué hago?** — Enlace de un solo uso con vigencia de 7 días; si ya se activó, ir a `/login`; si venció, pedir nueva invitación al administrador.
4. **Me aparece «Demasiados intentos» al iniciar sesión, ¿se bloqueó mi cuenta?** — Límite temporal de 5 intentos/min por correo; esperar el tiempo indicado y reintentar.
5. **¿Por qué se cerró mi sesión sola?** — Expiración por seguridad (1 hora por defecto) con retorno a `/login`.
6. **¿Cómo agrego BOX a la pantalla de inicio de mi celular (iPhone o Android)?** — Pasos en Safari (iPhone) y Chrome (Android) para agregar el acceso directo tipo app.

#### Categoría: `membresias` — Membresías, planes y pagos
6. **¿Por qué no puedo reservar una clase si ya tengo cuenta?** — Requisito de membresía `ACTIVE` y vigente (`MEMBERSHIP_REQUIRED`).
7. **¿Cómo solicito un plan nuevo o una renovación?** — Selección desde `/inicio`; queda `PENDING` hasta confirmación administrativa del pago.
8. **¿Hasta qué hora del día de vencimiento puedo entrenar?** — Vigencia inclusiva hasta el final del día en `America/Asuncion`.
9. **¿Los pagos se realizan con tarjeta dentro de la web?** — No hay pasarela online; el pago se realiza en el box o por transferencia y el administrador lo registra (Efectivo, Transferencia o Tarjeta de crédito).
10. **¿Cuándo llegan los correos de recordatorio de vencimiento?** — 5 días antes, 2 días antes y el mismo día del vencimiento, con datos bancarios, alias y enlace de WhatsApp.

#### Categoría: `reservas` — Clases, reservas y lista de espera
11. **¿Cuál es la diferencia entre «Confirmada» y «Lista de espera»?** — Cupo libre → `Confirmada`; turno completo → `Lista de espera` con posición `#N`.
12. **¿Cómo funciona la promoción desde la lista de espera?** — Al cancelarse un lugar confirmado, sube automáticamente el primero elegible (cuenta y membresía activas).
13. **¿Hasta cuándo puedo cancelar una reserva?** — Antes del inicio y dentro de la ventana de cancelación configurada por el box (`BOOKING_CANCELLATION_CLOSED`).
14. **¿Puedo reservar dos veces en la misma clase o volver a reservar si cancelé?** — Una reserva activa por turno; tras cancelar se puede volver a reservar si sigue abierto.
15. **¿Qué pasa si el box cancela un turno en el que yo tenía reserva?** — Todas las reservas confirmadas y en espera del turno pasan a `Cancelada`.

#### Categoría: `admin` — Administración y operación
16. **¿Cómo doy de alta a un atleta nuevo sin crearle una contraseña?** — Desde **Usuarios → + Nuevo** con teléfono obligatorio; al guardar se habilita el botón de WhatsApp con el link listo.
17. **¿Por qué no puedo eliminar un plan que ya no ofrecemos?** — Solo se eliminan planes sin membresías asociadas (`PLAN_IN_USE`); en otro caso se desactivan.
18. **¿Qué necesito completar para cargar una promoción en un plan?** — Los 3 campos juntos: nombre de promoción, porcentaje de descuento y fecha límite (`PLAN_INVALID_PROMOTION`).
19. **¿Qué diferencia hay entre dar de baja un usuario y eliminarlo?** — Baja lógica (`is_active = false`): bloquea acceso conservando historial; no permite desactivar ni quitar rol al último `ADMIN`.
20. **¿Cuándo conviene congelar una membresía?** — Para pausar una cuota activa (lesión/viaje) y reactivarla luego dentro de su vigencia; congelada no permite reservar.

---

## 4. Experiencia y estados

- **Layout:** encabezado limpio con marca **BOX**, subtítulo, botón contextual («Volver al portal» / «Ingresar»), barra de pestañas (`role="tablist"`) y contenido en 2 columnas en escritorio (índice *sticky* lateral + tarjetas) y 1 columna en móvil.
- **Estados cubiertos (D-FE-09):**
  - **Loading:** fallback de `<Suspense>` con `Skeleton` mientras hidrata `useSearchParams`.
  - **Success:** guía completa renderizada o listado de FAQs filtradas con contador de resultados.
  - **Empty (en FAQ):** cuando la búsqueda no arroja coincidencias, muestra `EmptyState` con botón **Limpiar filtros**.
  - **Fallback defensivo:** un parámetro `?seccion=` inválido resuelve sin error a la pestaña inicial (`acceso`).
- **Accesibilidad (WCAG 2.2 AA):**
  - Skip link «Saltar al contenido» y estructura de encabezados jerárquica (`h1` → `h2` → `h3`).
  - Pestañas con `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls` y navegación por teclado.
  - Acordeón de FAQ con `button` nativo, `aria-expanded`, `aria-controls` y foco visible (`focus-visible:ring-2`).
  - Tokens exclusivos de `app/globals.css` (`bg-background`, `bg-surface`, `text-muted`, `bg-brand`, `bg-brand-soft`, `border`).

---

## 5. Criterios de aceptación

```gherkin
Escenario: Acceso público sin sesión
  Dado un visitante sin cookie box_session
  Cuando navega a /ayuda
  Entonces la página carga sin redirigir a /login
  Y el encabezado muestra el botón «Ingresar»

Escenario: Acceso autenticado desde el portal
  Dado un usuario autenticado con cookie box_session
  Cuando hace clic en «Centro de ayuda» en el sidebar o en el menú de usuario
  Entonces abre /ayuda
  Y el encabezado muestra el botón «Volver al portal»

Escenario: Enlace directo a Preguntas frecuentes
  Dado cualquier usuario
  Cuando abre /ayuda?seccion=faq
  Entonces se activa la pestaña «Preguntas frecuentes»
  Y se listan las 4 categorías con el buscador visible

Escenario: Búsqueda y filtrado en Preguntas frecuentes
  Dado un usuario en la pestaña «Preguntas frecuentes»
  Cuando escribe «contrasena» (sin tilde) en el buscador
  Entonces se muestran únicamente las preguntas relacionadas con contraseñas
  Y al hacer clic en una pregunta se despliega su respuesta

Escenario: Búsqueda sin resultados en FAQ
  Dado un usuario en la pestaña «Preguntas frecuentes»
  Cuando escribe un término inexistente como «zzzzz»
  Entonces se muestra un estado vacío con botón «Limpiar filtros»
  Y al presionarlo vuelve a mostrar todas las preguntas

Escenario: Parámetro de sección inválido
  Dado cualquier usuario
  Cuando abre /ayuda?seccion=inexistente
  Entonces la página carga sin errores en la pestaña «Primer ingreso»

Escenario: Generación estática en build
  Cuando se ejecuta npm run build
  Entonces /ayuda se prerenderiza como ruta estática sin depender de box-core
```

---

## 6. Fuera de alcance

- Edición de manual o preguntas frecuentes desde base de datos / panel CMS.
- Endpoints nuevos en `box-core`.
- Chat en vivo, formulario de soporte o envío de tickets.
- Capturas embebidas externas o dependencias de MDX / Markdown runtime.
