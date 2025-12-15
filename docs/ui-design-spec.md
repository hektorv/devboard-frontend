# DevBoard — Especificación de Diseño UI/UX (v0.1)

## Resumen ejecutivo ✅

**Objetivo:** Proponer una interfaz minimalista, moderna y sorprendente para DevBoard que sea accesible, ágil y coherente con la arquitectura frontend (Vue + Pinia). El documento define: principios de diseño, pantallas clave, componentes, comportamiento, microinteracciones, accesibilidad y una guía práctica para usar `fetch` en el cliente.

---

## Principios de diseño 🎯
- **Minimalismo funcional:** eliminar elementos innecesarios; cada elemento tiene propósito.
- **Jerarquía visual clara:** tipografía, espaciado y color orientados a tareas importantes (projects/board/tasks).
- **Consistencia y reusabilidad:** componentes atómicos y tokens de diseño (colores, tipografías, espaciado).
- **Delightful microinteractions:** microanimaciones sutiles que dan feedback (drag&drop, confirm dialogs, toasts).
- **Accesibilidad de serie (A11Y):** full keyboard, roles ARIA, contraste >= 4.5 (texto normal) cuando sea necesario.

---

## Público objetivo y escenarios de uso
- Equipo de desarrollo que gestiona proyectos y tareas. Usuarios habituales necesitan rapidez para: crear tareas, mover tareas en Kanban, asignar usuarios y cerrar tareas/proyectos.
- Flujos prioritarios:
  1. Seleccionar proyecto activo.
  2. Revisar tablero Kanban (Backlog / In Progress / Done).
  3. Crear/Editar/Asignar/Archivar tareas y proyectos.

---

## Paleta y estilo visual ✨
- Estilo general: moderno, espacioso, con colores neutros y acentos modernos.

- Paleta propuesta (variables CSS / tokens):
  - --bg: #0F1724 (dark base) or #FFFFFF (light mode)
  - --surface: #0B1220 / #F8FAFF
  - --muted: #94A3B8
  - --text: #0F1724 / #0F1724 (light)
  - --primary: #2563EB (azul brillante)
  - --accent: #06B6D4 (teal)
  - --success: #10B981
  - --danger: #EF4444
  - --glass: rgba(255,255,255,0.04)

- Tipografía:
  - System UI stack: Inter / UI-System-fonts
  - Weights: 400 (regular), 600 (semibold), 700 (bold)
  - Scale: 16px base — H1 28px, H2 20px, H3 16px

- Espaciado / layout:
  - Base unit: 8px (spacing scale: 4,8,12,16,24,32)
  - Border radius: 8px for cards, 12px for modals

- Iconografía: SVGs lineales, tamaños: 16/20/24/32

---

## Breakpoints & responsive
- mobile: up to 640px — stack columns vertically; board shows a dropdown to filter columns or horizontal scrolling.
- tablet: 641–1024px — 2 columns visible, responsive modals.
- desktop: >= 1024px — full 3-column Kanban.

---

## Pantallas principales (Wireframes - descripciones)

### 1) Projects View
- Left area: Project selector (compact list with search). Active project displayed with accent color.
- Main: Project details (name, description, status, finished_at) and actions: Edit, Change Status, Delete.
- CTA prominente: "Create project" floating in top-right.

### 2) Board View (Kanban)
- Top bar: project selector (minimizable), filter (search q, assignee, priority), "New Task" button.
- Kanban columns: Backlog | In Progress | Done — each column shows TaskCards, column header with count + add-task button.
- TaskCard: title, priority chip, assignee avatar, truncated description, badges for `finished_at` or `due`.
- Drag & drop to change status (with subtle shadow + spring animation). On drop, optimistically update and show toast on success/failure.

### 3) Task modal
- Modal centered, form-like, with fields: title, description (markdown minimal), priority, assignee (typeahead + avatars), status (only for edit), save/cancel.
- Inline validation, accessible labels and keyboard-first (Enter/Shift+Enter to submit/save shortcuts). 

### 4) Users View
- List users with search, create/edit modal, toggle for active/inactive. Disallow assignment of inactive users on UI (disabled in selector and shown as inactive with tooltip).

---

## Component library (atomic)
- Layout components: `PageShell`, `TopBar`, `Sidebar`, `ContentGrid`
- Surfaces: `Card`, `Modal`, `Popover`, `Toast`
- Inputs: `TextInput`, `TextArea`, `Select`, `Typeahead`, `Checkbox`, `Radio`
- Composite: `ProjectSelector`, `KanbanColumn`, `TaskCard`, `TaskFormModal`, `UserList`, `Avatar`, `StatusBadge`

Composición: components are *thin* and receive data from stores; they emit events. All business rules must live in stores.

---

## Microinteractions & animations (subtle, purposeful)
- Drag & drop: subtle lift (+8px), shadow, placeholder height animation, target column header briefly pulses.
- Buttons: quick 120ms scale down on press, color transitions on hover.
- Toasts: slide up from bottom-right with fade, auto-dismiss in 4s (pause on hover), include 'Undo' for destructive operations.
- Modals: scale+fade (ease cubic-bezier(.2,.8,.2,1)).

---

## Accessibility (A11Y) ✅
- All interactive elements keyboard accessible (Tab order clear). 
- ARIA roles for lists and dialogs (role="dialog", aria-modal="true").
- Color contrast: ensure text >= 4.5 contrast ratio.
- Focus management: trap focus in modal; return focus to trigger on close.
- Support for reduced motion preference (prefers-reduced-motion: reduce animations).

---

## Error states & loading
- Global loading overlay optional; per-list loaders preferred.
- Error UI: inline field errors + global error banner with `Retry` action.
- For business-rule errors (409): show a dialog explaining cause and suggested action (e.g., "Project is archived — reopen to edit or create a new project"). Use `error_code` for analytics.

---

## Design tokens / implementation hints (CSS variables)
```css
:root{
  --gap-1: 4px; --gap-2: 8px; --gap-3: 12px; --gap-4: 16px;
  --radius-card: 8px; --radius-modal: 12px;
  --color-bg: #fff; --color-surface: #f8faff; --color-text: #0f1724; --color-primary: #2563EB;
}
```
Use tokens as the single source of truth.

---

## Integración con API — usar `fetch` (no axios) 🔧
- Rationale: `fetch` is built-in, modern and supports `AbortController` for cancellation; keep API layer minimal and stateless.

### Minimal `api/http.ts` example (TypeScript / module):
```ts
export type ApiError = { error_code: string; message: string; details?: any; trace_id?: string };

async function http<T>(input: RequestInfo, init?: RequestInit, signal?: AbortSignal): Promise<T> {
  const res = await fetch(input, { ...init, signal, headers: { 'Content-Type': 'application/json', ...(init?.headers||{}) } });
  const text = await res.text();
  let payload: any = null;
  try { payload = text ? JSON.parse(text) : null; } catch(e) { /* ignore */ }

  if (!res.ok) {
    const err: ApiError = payload ?? { error_code: 'http_error', message: res.statusText };
    throw err;
  }

  return payload as T;
}

// Usage: const controller = new AbortController(); http('/api/projects', { method: 'GET' }, controller.signal)
```

- Error normalization: parse `ErrorResponse` from server and throw `ApiError`. Stores should catch and map errors to UI messages.
- Use `AbortController` on long-running requests (search, list updates) to avoid races.
- For optimistic updates (e.g., drag drop), update store immediately and call API; on 409 revert and show conflict dialog.

---

## Acceptance criteria y tests propuestas ✅
- US-04.3: When task status -> DONE, `finished_at` is set (contract test: patch status, check `finished_at` not-null and ISO timestamp). When reopened, `finished_at` cleared.
- US-04.4: When project in `ARCHIVED`/`ON_HOLD`, creating/editing/deleting tasks returns `409` and UI shows clear dialog.
- Interaction tests: drag-and-drop changes status, toast shown, state persisted.
- Accessibility tests: keyboard navigation (tab order), focus trap on modal.

---

## Deliverables & próximos pasos
1. Añadir `docs/ui-design-spec.md` (este documento). ✅
2. Crear assets/wireframes (Figma o PNG) a partir de las pantallas descritas. (siguiente paso)
3. Implementar tokens globales (CSS vars) y un `Theme` base en `src/styles.css`.
4. Implementar `ProjectSelector`, `KanbanColumn` y `TaskCard` como primera iteración.

---

## Notas finales / Buenas prácticas
- Mantener componentes `thin` (sin lógica de negocio). Stores y API deben orquestar reglas.
- Mantener un catálogo de tokens y componentes documentado (Storybook recomendado para vNext).
- Priorizar accesibilidad en todas las implementaciones.

