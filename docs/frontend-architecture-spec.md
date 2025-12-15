# DevBoard — Documento de Arquitectura de Frontend (v1.0)

## 1. Objetivo

Definir la arquitectura del frontend de DevBoard como **aplicación Vue** en repositorio independiente, consumiendo la API del backend mediante un contrato OpenAPI, manteniendo:

* **Componentes UI sin lógica de negocio** (solo render + eventos).
* Lógica de aplicación encapsulada en **stores** (Pinia).
* Capa de acceso a datos (API client) separada y sin estado.
* Código y comentarios en **inglés**. 

---

## 2. Alcance del frontend (MVP)

Incluye:

* Gestión de Projects (listar/crear/editar/cambiar estado).
* Selector de Project activo.
* Tablero Kanban por Project (Backlog / In Progress / Done).
* Gestión de Tasks (crear/editar/eliminar/cambiar estado) dentro del Project activo.
* Asignación de Task a `assignee_user_id` (selección desde lista de Users).
* Gestión de Users (listar/crear/editar/desactivar) para asignación.

No incluye:

* Autenticación, roles, sesiones.
* Permisos por usuario.
* E2E tests obligatorios (opcionales).

---

## 3. Principios arquitectónicos

### 3.1 Repo independiente (anti-confusión IA)

* El repositorio frontend **no contiene** Flask, SQLAlchemy, migraciones ni código de DB.
* No se generan endpoints ni modelos backend aquí.
* Se asume backend en ejecución aparte (o mock), y el frontend se limita a consumir `/api`.

### 3.2 Separación de responsabilidades

* **Views/Components**: UI; nunca llaman directamente a endpoints.
* **Stores (Pinia)**: estado + acciones (use cases del frontend).
* **API layer**: funciones puras de HTTP (sin estado global).
* **Domain types**: tipos/enums consistentes con OpenAPI.

### 3.3 Contrato único

* OpenAPI define payloads/enums/errores.
* Tipos del frontend deben alinearse con OpenAPI (manual o generación futura).

### 3.4 Código en inglés

* Nombres, variables, comentarios y docstrings: inglés.

---

## 4. Estructura del repositorio (scaffolding)

```
devboard-frontend/
  package.json
  vite.config.ts
  .env.example
  README.md

  src/
    main.ts
    styles.css

    domain/
      types.ts            # Project, Task, User, enums (from OpenAPI)
      errors.ts           # ErrorResponse, ApiError

    api/
      http.ts             # fetch/axios wrapper: base request + error parsing
      projects_api.ts      # REST calls only
      tasks_api.ts         # REST calls only
      users_api.ts         # REST calls only

    stores/
      projects_store.ts    # projects + currentProject + actions
      tasks_store.ts       # tasks per project + actions + filters
      users_store.ts       # users list + actions (for assignment)
      ui_store.ts          # modals/toasts/loading flags (optional)

    views/
      ProjectsView.vue     # project list + project create/edit/status
      BoardView.vue        # kanban + filters + task operations
      UsersView.vue        # user management for assignment

    components/
      ProjectSelector.vue
      KanbanBoard.vue
      KanbanColumn.vue
      TaskCard.vue
      TaskFormModal.vue
      ProjectFormModal.vue
      UserFormModal.vue
      ConfirmDialog.vue

    utils/
      mapping.ts           # grouping tasks by status, sorting, etc.
      formatting.ts
```

**Regla de dependencias:**

* `components/` → importa `stores/` (nunca `api/` directo).
* `stores/` → importa `api/` y `domain/`.
* `api/` → importa `domain/` (tipos) y `errors` (parseo).
* `domain/` no depende de nadie.

---

## 5. Diseño de Domain Types (alineación con OpenAPI)

En `domain/types.ts` se definen (o generan):

* `Project`, `ProjectStatus`
* `Task`, `TaskStatus`, `TaskPriority`
* `User`
* Tipos de payload: `CreateProjectInput`, `UpdateProjectInput`, etc.

**Regla:** los enums deben coincidir exactamente con OpenAPI para evitar drift.

---

## 6. API Layer (sin estado)

### 6.1 Responsabilidad

* Encapsular llamadas HTTP y parseo de errores.
* No almacenar estado.
* No tener lógica de UI ni de negocio.

### 6.2 Manejo de errores

* Parsear `ErrorResponse` del backend (`error_code`, `message`, `details`).
* Normalizar a un `ApiError` consumible por stores.

---

## 7. Stores (Pinia) — separación de lógica

### 7.1 ProjectsStore

**State**

* `projects: Project[]`
* `currentProjectId: number | null`
* `loading: boolean`
* `error: ApiError | null`

**Getters**

* `currentProject`
* `isCurrentProjectReadOnly` (true si status != ACTIVE)

**Actions**

* `fetchProjects()`
* `createProject(input)`
* `updateProject(projectId, input)`
* `deleteProject(projectId)`
* `changeProjectStatus(projectId, status)`
* `setCurrentProject(projectId)`

### 7.2 TasksStore

**State**

* `tasksByProject: Record<number, Task[]>`
* `loadingByProject: Record<number, boolean>`
* `errorByProject: Record<number, ApiError | null>`
* `filtersByProject: Record<number, TaskFilters>` *(q, status, priority, assignee_user_id)*

**Getters**

* `tasksForProject(projectId)`
* `groupedTasks(projectId)` → `{ BACKLOG:[], IN_PROGRESS:[], DONE:[] }`
* `filteredTasks(projectId)` (si se filtra localmente; si no, se delega a API)

**Actions**

* `fetchTasks(projectId, filters?)`
* `createTask(projectId, input)`
* `updateTask(projectId, taskId, input)`
* `deleteTask(projectId, taskId)`
* `changeTaskStatus(projectId, taskId, status)`

**Regla de coordinación (con ProjectsStore)**

* Antes de cualquier acción mutante, la store debe consultar `ProjectsStore.isCurrentProjectReadOnly`.
* Si está en read-only: bloquear acción en frontend (con mensaje), sin llamar API.

> Importante: el backend sigue siendo la fuente de verdad y puede devolver 409; el frontend debe manejarlo.

### 7.3 UsersStore

**State**

* `users: User[]`
* `loading: boolean`
* `error: ApiError | null`

**Getters**

* `activeUsers`
* `userById(id)`

**Actions**

* `fetchUsers()`
* `createUser(input)`
* `updateUser(userId, input)`
* `deactivateUser(userId)` *(o delete semántico)*

**Regla:** el UI de asignación debe ofrecer por defecto solo `activeUsers`.

### 7.4 UIStore (opcional)

Centraliza estado de UI:

* modales (open/close)
* confirmaciones
* toasts
* busy indicators globales

Evita que componentes compartan estado por props drilling.

---

## 8. Componentes y Views (UI “thin”)

### 8.1 Principio “thin components”

* Los componentes:

  * leen estado desde stores (computed)
  * disparan acciones de stores (events)
* No contienen reglas de negocio como:

  * “qué estados permiten edición”
  * “quién puede asignar”
  * “qué ocurre si el proyecto está archived”
    Esas reglas están en stores (y validadas por backend).

### 8.2 Views (composición)

* `ProjectsView`: orquesta listado y edición de Projects usando ProjectsStore.
* `BoardView`: orquesta Kanban + filtros + CRUD de Tasks usando ProjectsStore + TasksStore + UsersStore.
* `UsersView`: orquesta CRUD de Users para mantener catálogo de asignación.

---

## 9. Integración local (frontend ↔ backend)

### 9.1 Vite proxy (recomendado)

* Front: `http://localhost:5173`
* Backend: `http://localhost:5000`
* Proxy de Vite: `/api` → backend

**Regla:** el frontend usa rutas relativas `/api/...` (no hardcode de host).

### 9.2 Variables de entorno (frontend)

* `.env.example` para:

  * `VITE_API_BASE` (opcional; preferir proxy en dev)
* `.env` ignorado por git.

---

## 10. Estrategia de tests (frontend)

No obligatoria para MVP, pero alineada con “lógica independizable”:

* Unit tests de stores (mock de `api/*`) para:

  * cambios de estado correctos
  * manejo de errores `ApiError`
  * bloqueo por project read-only
* Tests de componentes opcionales (smoke tests).

---

## 11. Buenas prácticas exigidas (frontend)

* Sin números mágicos: enums y constantes centralizados.
* Stores como única capa de lógica de aplicación (evitar lógica duplicada en componentes).
* Errores y mensajes centralizados (UIStore o helper).
* Código/comentarios en inglés; documentación en español. 

---

## 12. Entregables del frontend

* Repo `devboard-frontend` con:

  * `package.json`, `vite.config.ts`, `.env.example`
  * estructura `src/` según arquitectura
  * `README.md` con:

    * instalación
    * ejecución
    * configuración proxy
    * referencia al contrato OpenAPI

---

## 13. Extracto: planificación para futura versión (vNext)

* Autenticación: almacenar token (si se adopta) en store dedicada (`auth_store`) y aplicar header Authorization en `api/http.ts`.
* Roles/permiso: políticas de UI (mostrar/ocultar acciones) siempre derivadas de claims del backend.
* Generación de tipos desde OpenAPI: sustituir `domain/types.ts` manual por generación automática.

---

