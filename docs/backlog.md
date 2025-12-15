Perfecto. Aquí están **las 3 historias faltantes** ya **generadas**, listas para añadir al backlog sin tocar nada más.

---

## EP-04 Reglas clave de negocio (extensión)

### **US-04.3 Política de `finished_at`**

**Objetivo:** definir comportamiento explícito y testeable.

* Given una **tarea** en estado distinto de `DONE`

* When la tarea cambia a `DONE`

* Then el sistema registra automáticamente `finished_at` con la fecha/hora actual

* Given una **tarea** en estado `DONE` con `finished_at` informado

* When la tarea cambia a `BACKLOG` o `IN_PROGRESS`

* Then el sistema limpia el campo `finished_at`

* Given un **proyecto** en estado distinto de `ARCHIVED`

* When el proyecto cambia a `ARCHIVED`

* Then el sistema registra automáticamente `finished_at`

* Given un **proyecto** en estado `ARCHIVED` con `finished_at` informado

* When el proyecto cambia a `ACTIVE` u `ON_HOLD`

* Then el sistema limpia el campo `finished_at`

---

### **US-04.4 Operaciones permitidas según estado del proyecto**

**Objetivo:** eliminar ambigüedad de reglas.

* Given un proyecto en estado `ACTIVE`

* When se crean, editan, eliminan o cambian de estado tareas

* Then la operación es permitida

* Given un proyecto en estado `ON_HOLD` o `ARCHIVED`

* When se intenta crear, editar, eliminar o cambiar el estado de una tarea

* Then el sistema rechaza la operación con error de negocio (`409`)

* Given un proyecto en estado `ARCHIVED`

* When se intenta editar su información descriptiva

* Then el sistema rechaza la operación

* Given un proyecto en estado `ARCHIVED`

* When se consulta el proyecto o sus tareas

* Then la operación es permitida (solo lectura)

---

## EP-00 Infraestructura (extensión)

### **US-00.3 Contrato OpenAPI consistente**

**Objetivo:** asegurar alineación backend–frontend.

* Given la especificación OpenAPI v1

* When el backend está implementado

* Then todos los endpoints, payloads, enums y códigos de error cumplen exactamente el contrato definido

* Given cambios en endpoints o modelos

* When se modifica el sistema

* Then la especificación OpenAPI se actualiza antes o junto con la implementación

