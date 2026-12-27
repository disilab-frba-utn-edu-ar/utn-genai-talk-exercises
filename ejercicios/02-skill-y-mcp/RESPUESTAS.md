# Ejercicio 2 — Respuestas

**Intentos hasta que la skill se disparó sola:**

**Nombre:** Jesica
**¿Intervinieron durante la tarea?** _Sin completar en Mi perfil._

## Preguntas sobre la skill

### 1. La `description`

**1.1** Pegá tu `description` final.

description: Crear nuevos endpoints de la API REST del proyecto Mentorías a Voluntad. Usar cuando se solicite implementar una nueva ruta, endpoint o handler HTTP en Express.

**1.2** ¿Cuántas versiones probaste hasta que se disparó sola en una sesión nueva? Indicá el `session` del log de la prueba que funcionó.

Probé una sola versión de la descripción. La skill se activó automáticamente en el primer intento, sin necesidad de mencionarla. La session fue ; 01a2b86d-1c41-70d3-b801-3192e96b908b

**1.3** ¿Qué cambió entre la primera y la última?

No hubo cambios de versiones, ya que la descripción inicial fue suficiente para que el agente identificara cuándo debía utilizar la skill.

La descripción especificaba tanto su fin como las situaciones en las que debía activarse: la creación de endpoints, rutas o handlers HTTP de la API REST del proyecto.

### 2. Cuándo se cargó

El agente cargó la skill antes de leer el código fuente de la aplicación y antes de realizar modificaciones.

La evidencia se encuentra en npm run logs:timeline

### 3. ¿Siguió el criterio?

**3.1** Elegí **dos** reglas de tu skill y mostrá en el diff que el agente las cumplió. Por ejemplo: la capa en la que puso cada cosa, o el test con `DATA_DIR` temporal.

El agente distribuyó los cambios entre las capas del servidor, respetando la separación de responsabilidades:

**3.2** ¿Alguna la ignoró? ¿Por qué creés que pasó?

El agente distribuyó los cambios entre las capas del servidor, respetando la separación de responsabilidades: y respecto a la privacidad implemento una vision publica

## Pregunta sobre el MCP conectado

### 4. Costo de tener MCP conectados

**4.1** ¿Cuántas expone?

El servidor Playwright MCP expone 25 herramientas, según lo observado al ejecutar /mcp

**4.2** ¿Conviene tener muchos MCP conectados todo el tiempo? ¿Qué le cuesta eso al contexto?

Es preferible conectar aquellos que sean necesarios para la tarea.

## Pregunta sobre lo que hizo en el navegador

### 5. Lo que encontró

**5.1** ¿Encontró algún problema real en la app usando el navegador que no se veía con los tests? Por ejemplo: de usabilidad, de accesibilidad o un dato privado en la red.

Sí. Al utilizar Playwright MCP para interactuar con la aplicación, el agente detectó problemas de usabilidad y accesibilidad durante la navegación real.

**5.2** ¿Qué no pudo verificar?

verifico de modo exitoso

## Preguntas sobre las herramientas del MCP

### 6. Herramientas usadas

**6.1** ¿Qué herramientas del MCP usó el agente y cuántas veces cada una?

Herramienta	Llamadas
browser_press_key	38
browser_snapshot	17
browser_network_request	14
browser_tabs	4
browser_type	3
browser_network_requests	2
browser_take_screenshot	2
browser_run_code_unsafe	1
browser_navigate	1
browser_resize	1
browser_console_messages	1
Total registrado	84
Cantidad de llamadas por herramienta MCPbrowser_press_key

38


browser_snapshot

17


browser_network_request

14


browser_tabs

4


browser_type

3


browser_network_requests

2


browser_take_screenshot

2


browser_run_code_unsafe

1


browser_navigate

1


browser_resize

1


browser_console_messages

1

**6.2** ¿Cuál devolvió las salidas más grandes?

La herramienta que devolvió la mayor cantidad acumulada de información al modelo fue browser_snapshot, con 95.260 caracteres distribuidos en 17 llamadas.

### 7. Una skill que usa el MCP

**7.1** Proponé una skill para este repo que **use** el MCP de Playwright. Por ejemplo: "verificar un flujo de reserva contra los escenarios de una spec".

Una skill llamada verificar-flujo-reserva para verificar el funcionamiento de un flujo de reserva de mentoría mediante pruebas end-to-end utilizando Playwright MCP.

**7.2** Escribí solo el encabezado y 5-6 líneas de criterio.

---
name: verificar-flujo-reserva
description: Verificar flujos de reserva de mentorías mediante Playwright MCP. Usar cuando se soliciten pruebas end-to-end, de accesibilidad o de privacidad del proceso de reserva.
---

## Para cerrar

**Modelo:** gpt-6

**Agente:** codex
