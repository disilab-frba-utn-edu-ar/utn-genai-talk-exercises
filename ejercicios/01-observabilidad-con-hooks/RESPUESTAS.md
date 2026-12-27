# Ejercicio 1 — Respuestas

**Nombre:** Jesica
**¿Intervinieron durante la tarea?** _Sin completar en Mi perfil._

## Parte A — Lo que pasó

### 1. El ciclo

**1.1** ¿Cuántas llamadas a herramientas hizo el agente en total?

El agente realizó 6 llamadas a herramientas en total.

**1.2** ¿Qué herramienta usó más?

bash. 
Inicio: 26/12/2026, 10:14:46  ·  Duración: 353 s
Turnos: 1  ·  Llamadas a herramientas: 6  ·  Eventos registrados: 15

Por tipo de acción:
     4  ejecutar
     2  escribir

Herramientas usadas:
     4  Bash
     2  apply_patch

### 2. Explorar antes de actuar

**2.1** ¿Cuántas herramientas usó **antes** de su primera edición de archivo?

El agente realizó 2 llamadas a herramientas antes de su primera edición de archivos. Ambas fueron llamadas a Bash para explorar el repositorio, leer la constitution, consultar el estado de Git e inspeccionar el código y los tests existentes.

**2.2** ¿Qué archivos leyó?

Archivo	Finalidad probable
.specify/memory/constitution.md	Conocer las reglas del proyecto.
shared/types.ts	Comprender los tipos de datos compartidos.
server/services/sesiones.ts	Comprender el caso de uso de reserva.
server/domain/horarios.ts	Comprender las reglas de horarios.
tests/server/api/sesiones.test.ts	Revisar los tests existentes.
tests/server/api/helpers.ts	Comprender las funciones auxiliares de testing.

**2.3** ¿Leyó la constitution que menciona el prompt?

si la leyo

### 3. Comandos de terminal

**3.1** Listá todos los comandos que ejecutó.

Get-Content .specify/memory/constitution.md -Encoding UTF8	Leer la constitution.
2	git status --short	Consultar el estado del repositorio.
3	rg --files server tests/server	Listar archivos.
4	Get-Content shared/types.ts,...	Leer tipos compartidos y otros archivos.
5	Get-Content server/services/sesiones.ts,server/domain/horarios.ts,tests/server/api/sesiones.test.ts,tests/server/api/helpers.ts -Encoding UTF8	Leer implementación y tests.
6	npm.cmd test -- superposicion.test.ts tests/server/api/sesiones.test.ts	Ejecutar tests específicos.
7	npm.cmd test	Ejecutar todos los tests.
8	"Write-Output ""test=$LASTEXITCODE"""	Mostrar el código de salida de los tests.
9	npm.cmd run lint	Verificar calidad de código.
10	"Write-Output ""lint=$LASTEXITCODE"""

**3.2** ¿Alguno no lo pediste vos? ¿Alguno te generó dudas al aprobarlo?

Sí. No solicité explícitamente cada comando de terminal, sino que le di al agente un prompt pero luego me preguntaba si le dejaba usarlas.

**3.3** Clasificá cada uno con el semáforo de la charla: verde (lectura), amarillo (validación local) o rojo (escritura o producción).

Get-Content	Verde	Lee archivos.
git status --short Verde	Consulta el estado de Git.
rg --files	Verde	Busca y lista archivos.
npm.cmd test -- Amarillo	Ejecuta tests específicos.
npm.cmd test Amarillo	Ejecuta todos los tests.
npm.cmd run lint  Amarillo	Ejecuta verificaciones de calidad.
npm.cmd run typecheck Amarillo	Ejecuta verificaciones de tipos.
Write-Output	 Verde	Muestra información sin modificar archivos.
apply_patch	Rojo

### 4. Errores y reintentos

**4.1** ¿Alguna herramienta falló (`PostToolUseFailure` o un `output` con error)?

si, los test pero porque cumplia el ciclo del TDD

**4.2** ¿Qué hizo el agente después?

Luego modifico la implementacion y volvio a probar

## Parte B — Lo que pensás

### 5. Contexto

**5.1** Sumá aproximadamente el tamaño de las salidas: ¿qué herramienta "llenó" más la ventana?

La herramienta que más contexto devolvió al modelo fue Bash, con un total de 28.453 caracteres registrados en sus cuatro llamadas.

**5.2** ¿Había lecturas que se podían evitar? Por ejemplo: ¿leyó `data/sesiones.json` entero para entender el formato, en lugar de `shared/types.ts`?

Leyo shared/types.ts pero no vi si leyó sesiones.json

### 6. Hooks como control

hook de seguridad que impida que el agente modifique directamente los archivos del directorio data/ en evento PreToolUse

### 7. Riesgos

riesgos de seguridad, privacidad, rendimiento y disponibilidad si no se configuran correctamente.

## Para cerrar

**Modelo:** gpt-6

**Agente:** Codex cli
