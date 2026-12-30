# API y contratos — Centro de ayuda (Manual de usuario y FAQ)

**Feature ID:** F10  
**Ruta frontend:** `/ayuda`  
**Dependencia de `box-core`:** Ninguna (página 100 % estática)

---

## 1. Endpoints de `box-core`

Esta feature **no consume endpoints HTTP** de `box-core`. Todo el contenido del manual y de las preguntas frecuentes vive versionado en el frontend (`src/content/help-manual.ts`) y se prerenderiza durante `next build`.

---

## 2. Contrato de enrutamiento y acceso (`proxy.ts`)

La ruta `/ayuda` debe quedar excluida del redireccionamiento a `/login` en `proxy.ts`:

```ts
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|login|activar-cuenta|ayuda).*)'],
}
```

---

## 3. Contrato de URL (query params y anclas)

| Parámetro | Valores válidos | Default | Comportamiento |
|---|---|---|---|
| `seccion` | `acceso`, `atletas`, `admin`, `coach`, `faq` | `acceso` | Selecciona la pestaña activa inicial. Cualquier otro valor hace fallback a `acceso`. |
| `categoria` | `todas`, `acceso`, `membresias`, `reservas`, `admin` | `todas` | Filtra la categoría inicial cuando `seccion=faq`. Cualquier otro valor hace fallback a `todas`. |
| `q` | Texto libre | `""` | Precarga el buscador de preguntas frecuentes cuando `seccion=faq`. |

Ejemplos de enlaces profundos usados desde el portal:
- `/ayuda?seccion=acceso` (desde `/login`)
- `/ayuda?seccion=faq` (desde `/activar-cuenta/[token]`)
- `/ayuda?seccion=faq&categoria=membresias`
- `/ayuda?seccion=atletas#reservas`

---

## 4. Contrato de sesión en cliente (opcional)

El componente `HelpHeader` consulta únicamente la existencia de la cookie de sesión en el navegador mediante `getClientToken()` (`src/lib/client-session.ts`) dentro de un `useEffect` (para no introducir diferencias de hidratación ni impedir el prerender estático):

- **Con token presente:** muestra el enlace `Volver al portal` hacia `/`.
- **Sin token:** muestra el enlace `Ingresar` hacia `/login`.

No invoca `/users/me` ni limpia la sesión.

---

## 5. Modelo de datos estático (`src/content/help-manual.ts`)

```ts
export type HelpTabId = 'acceso' | 'atletas' | 'admin' | 'coach' | 'faq'
export type FaqCategoryId = 'acceso' | 'membresias' | 'reservas' | 'admin'

export interface ManualStep {
  title: string
  description: string
}

export interface ManualCallout {
  tone: 'info' | 'tip' | 'warning'
  title: string
  body: string
}

export interface ManualBlock {
  id: string
  title: string
  route?: string
  summary: string
  steps?: ManualStep[]
  rules?: string[]
  callout?: ManualCallout
}

export interface ManualGuide {
  id: Exclude<HelpTabId, 'faq'>
  label: string
  eyebrow: string
  title: string
  subtitle: string
  blocks: ManualBlock[]
}

export interface FaqItem {
  id: string
  category: FaqCategoryId
  question: string
  answer: string
  keywords?: string[]
  relatedCode?: string
}
```

---

## 6. Códigos de error referenciados en la documentación

La guía y las FAQ documentan en lenguaje natural los códigos reales definidos en `src/lib/errors.ts` y `box-core/src/common/errors/error-codes.ts`, entre ellos: `AUTH_INVITATION_INVALID`, `AUTH_INVITATION_EXPIRED`, `AUTH_TOKEN_EXPIRED`, `AUTH_USER_INACTIVE`, `RATE_LIMITED`, `MEMBERSHIP_REQUIRED`, `BOOKING_ALREADY_EXISTS`, `BOOKING_CANCELLATION_CLOSED`, `WOD_ALREADY_STARTED`, `PLAN_IN_USE`, `PLAN_INVALID_PROMOTION`, `USER_LAST_ADMIN`.
