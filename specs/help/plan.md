# Plan de implementación — Centro de ayuda (Manual de usuario y FAQ)

**Feature ID:** F10  
**Estado:** Completo  
**Precondición:** `box` sincronizado con `origin/main` y contratos de `specs/help/spec.md` y `specs/help/api.md` aprobados.

---

## Archivos previstos

### Nuevos
```text
app/ayuda/page.tsx
src/content/help-manual.ts
src/content/help-manual.spec.ts
src/components/features/help/help-header.tsx
src/components/features/help/help-center.tsx
src/components/features/help/manual-section.tsx
src/components/features/help/faq-section.tsx
src/components/features/help/help-center.spec.tsx
tests/e2e/help.spec.ts
```

### Modificados
```text
proxy.ts
src/components/layout/sidebar.tsx
src/components/layout/user-menu.tsx
src/components/features/auth/login-form.tsx
src/components/features/auth/activate-account-form.tsx
specs/README.md
```

---

## Tareas

### 1. Enrutamiento público y contenido estático

- [x] Excluir `ayuda` del `matcher` en `proxy.ts` para permitir acceso sin sesión.
- [x] Crear `src/content/help-manual.ts` con los tipos, las 4 guías del manual (`acceso`, `atletas`, `admin`, `coach`) y las 20 preguntas frecuentes categorizadas (`acceso`, `membresias`, `reservas`, `admin`).
- [x] Implementar helpers puros en `src/content/help-manual.ts`: `normalizeHelpTab`, `normalizeFaqCategory` y `filterFaqs` (insensible a mayúsculas y tildes).

### 2. Componentes de UI del Centro de ayuda y FAQ

- [x] Crear `src/components/features/help/help-header.tsx` con la marca **BOX**, subtítulo y botón contextual («Volver al portal» si existe sesión en cliente / «Ingresar» si no).
- [x] Crear `src/components/features/help/manual-section.tsx` para renderizar bloques con ruta, pasos numerados, reglas y avisos (`info` / `tip` / `warning`) usando los tokens de `app/globals.css`.
- [x] Crear `src/components/features/help/faq-section.tsx` con:
  - Buscador instantáneo con botón de limpieza.
  - Filtros por categoría (`Todas`, `Acceso y cuenta`, `Membresías y pagos`, `Clases y reservas`, `Administración`).
  - Acordeón accesible (`aria-expanded`, `aria-controls`, navegación por teclado) + acción «Expandir todas / Contraer todas».
  - Estado vacío (`EmptyState`) con botón «Limpiar filtros» cuando no hay resultados.
- [x] Crear `src/components/features/help/help-center.tsx` con pestañas (`role="tablist"`), lectura inicial de `?seccion=`, `?categoria=` y `?q=`, índice lateral *sticky* en escritorio y CTA hacia **Preguntas frecuentes** al pie de cada guía.
- [x] Crear `app/ayuda/page.tsx` como Server Component estático con `metadata` (`title: 'Centro de ayuda · BOX'`) y `<Suspense>` con skeleton fallback.

### 3. Puntos de entrada en el portal

- [x] Agregar enlace «Centro de ayuda» (`/ayuda`) en el pie de `src/components/layout/sidebar.tsx`.
- [x] Agregar opción «Ayuda y preguntas frecuentes» (`/ayuda`) en `src/components/layout/user-menu.tsx` (`role="menuitem"`).
- [x] Agregar enlace «¿Necesitás ayuda para ingresar?» (`/ayuda?seccion=acceso`) en `src/components/features/auth/login-form.tsx`.
- [x] Agregar enlace «Ver guía de activación y preguntas frecuentes» (`/ayuda?seccion=faq`) en `src/components/features/auth/activate-account-form.tsx`.

### 4. Pruebas y Definition of Done

- [x] Crear `src/content/help-manual.spec.ts` verificando IDs únicos, categorías completas y filtrado sin distinguir tildes ni mayúsculas.
- [x] Crear `src/components/features/help/help-center.spec.tsx` probando cambio de pestañas, filtros por categoría, búsqueda, acordeón, estado vacío y fallback de `?seccion=` inválido.
- [x] Crear `tests/e2e/help.spec.ts` validando acceso a `/ayuda` sin sesión, navegación a FAQ, búsqueda/expansión y auditoría `@axe-core/playwright` sin violaciones críticas/serias (pendiente de ejecutar contra servidor levantado en entorno E2E).
- [x] Ejecutar `npm run lint`, `npm test` y `npm run build` confirmando que `/ayuda` se genera como ruta estática sin errores de TypeScript.
- [x] Actualizar el estado de F10 en `specs/README.md` a `Completo` al finalizar.
