# DevBoard — Documento de Especificación de Requisitos del Proyecto (SRD) (v1.3)

## 1. Nombre

**DevBoard**

## 2. Propósito

Desarrollar una aplicación web para equipos de desarrollo de software que permita gestionar **proyectos** y, dentro de cada proyecto, **tareas**, organizadas mediante un flujo tipo Kanban, con asignación de tareas a **usuarios** y registro de fechas de cierre.

## 3. Alcance

### 3.1 Incluye (MVP)

* Gestión de proyectos.
* Gestión de tareas asociadas obligatoriamente a un proyecto.
* Gestión básica de usuarios (CRUD) para permitir asignación consistente de tareas.
* Estados para proyectos y tareas.
* Visualización de tareas por proyecto.
* Interacción mediante una API REST.
* Persistencia de la información.
* Registro de fecha de cierre (`finished_at`) en proyectos y tareas.

### 3.2 Fuera de alcance

* Autenticación (login) y control de accesos (roles/perfiles).
* Notificaciones automáticas.
* Dependencias entre tareas.

## 4. Actores

* **Miembro del equipo**: gestiona proyectos, tareas y usuarios.
* **Consumidor de API**: integra el sistema con otras herramientas.

## 5. Requisitos funcionales

### Proyectos

**RF-P01. Crear proyecto**
El sistema permite crear un proyecto.

**RF-P02. Consultar proyectos**
El sistema permite listar proyectos y consultar un proyecto concreto.

**RF-P03. Editar proyecto**
El sistema permite modificar la información de un proyecto.

**RF-P04. Eliminar proyecto**
El sistema permite eliminar un proyecto.

**RF-P05. Cambiar estado del proyecto**
El sistema permite asignar y modificar el estado de un proyecto.

**RF-P06. Registrar cierre del proyecto**
El sistema permite registrar la fecha de cierre de un proyecto mediante el campo `finished_at` cuando el proyecto es cerrado.

---

### Tareas

**RF-T01. Crear tarea**
El sistema permite crear una tarea asociada a un proyecto existente.

**RF-T02. Consultar tareas**
El sistema permite listar y consultar tareas asociadas a un proyecto.

**RF-T03. Editar tarea**
El sistema permite modificar una tarea.

**RF-T04. Eliminar tarea**
El sistema permite eliminar una tarea.

**RF-T05. Cambiar estado de tarea**
El sistema permite cambiar el estado de una tarea dentro del flujo definido.

**RF-T06. Asignar tarea a usuario**
El sistema permite asignar una tarea a un usuario existente mediante un identificador de usuario.

**RF-T07. Registrar cierre de la tarea**
El sistema permite registrar la fecha de cierre de una tarea mediante el campo `finished_at` cuando la tarea es cerrada.

---

### Usuarios

**RF-U01. Crear usuario**
El sistema permite crear un usuario.

**RF-U02. Consultar usuarios**
El sistema permite listar usuarios y consultar un usuario concreto.

**RF-U03. Editar usuario**
El sistema permite modificar la información de un usuario.

**RF-U04. Desactivar usuario**
El sistema permite desactivar un usuario para impedir su uso en nuevas asignaciones.

---

### Reglas de negocio

**RB-01. Asociación obligatoria**
Toda tarea debe pertenecer a un único proyecto.

**RB-02. Estados de proyecto**
Un proyecto puede encontrarse en uno de los siguientes estados:

* **ACTIVE**
* **ON_HOLD**
* **ARCHIVED**

**RB-03. Estados de tarea**
Una tarea puede encontrarse en uno de los siguientes estados:

* **BACKLOG**
* **IN_PROGRESS**
* **DONE**

**RB-04. Restricciones por estado del proyecto**
El comportamiento permitido sobre las tareas depende del estado del proyecto al que pertenecen.
*(Las restricciones concretas y su aplicación técnica se definen en el documento de Arquitectura.)*

**RB-05. Asignación consistente**
Si una tarea tiene usuario asignado, dicho usuario debe existir.

**RB-06. Usuarios desactivados**
Un usuario desactivado no debe ser asignable a nuevas tareas.

**RB-07. Fecha de cierre (`finished_at`)**
El campo `finished_at` representa la fecha/hora de cierre del elemento (proyecto o tarea) cuando este se considera cerrado.
*(La política exacta de establecimiento/limpieza de `finished_at` se define en Arquitectura.)*

---

## 6. Requisitos no funcionales

**RNF-01. Desacoplamiento**
El sistema debe permitir una separación clara entre frontend y backend.

**RNF-02. Consistencia funcional**
Las operaciones deben respetar las reglas de negocio definidas.

**RNF-03. Evolutividad**
La solución debe permitir la incorporación futura de autenticación y control de accesos sin cambios disruptivos en el modelo de asignación.

**RNF-04. Documentación**
Las funcionalidades expuestas deben estar documentadas mediante una especificación formal.

---

## 7. Modelo conceptual (alto nivel)

### Proyecto

* Identificador
* Información descriptiva
* Estado
* Fecha de cierre (`finished_at`)

### Tarea

* Identificador
* Proyecto asociado
* Información descriptiva
* Estado
* Prioridad
* Usuario asignado (referencia a usuario)
* Fecha de cierre (`finished_at`)

### Usuario

* Identificador
* Información descriptiva
* Estado de actividad (activo/inactivo)

Relaciones:

* Un **Proyecto** puede tener **múltiples Tareas**.
* Una **Tarea** pertenece a **un único Proyecto**.
* Una **Tarea** puede estar asignada a **cero o un Usuario**.
* Un **Usuario** puede tener **múltiples Tareas** asignadas.

---

## 8. Criterios de aceptación (MVP)

* Es posible crear y gestionar proyectos.
* No se pueden crear tareas sin proyecto.
* Las tareas se visualizan por proyecto.
* Los estados de proyectos y tareas se respetan.
* Es posible crear y gestionar usuarios (incluida desactivación).
* Es posible asignar tareas a usuarios existentes.
* No es posible asignar nuevas tareas a usuarios desactivados.
* Se registra `finished_at` al cerrar tareas y proyectos, respetando las reglas definidas.
* El sistema mantiene la coherencia de las reglas de negocio.

---

## 9. Restricciones del desarrollo

* El proceso y las decisiones deben documentarse.

---

### Estado actual

✔ Documento de **Especificación** actualizado a SRD v1.3
✔ Sin decisiones técnicas embebidas (detalles en Arquitectura)
✔ Apto para evaluación académica

---
