---
name: nuevo-endpoint
description: Crear nuevos endpoints de la API REST del proyecto Mentorías a Voluntad. Usar cuando se solicite implementar una nueva ruta, endpoint o handler HTTP en Express.
---

# Creación de endpoints

Antes de implementar, consultar `.specify/memory/constitution.md`
y respetar sus principios.

## 1. Análisis previo

Antes de escribir código, preguntar:

- ¿Quién consume el endpoint: una pantalla del cliente,
  la mentora o el colectivo?
- ¿Qué sucede si falla?
- ¿Qué datos de entrada debe validar?
- ¿Devuelve algún dato personal?

## 2. Arquitectura en capas

Respetar las responsabilidades de cada capa:

- `server/routes/`: gestionar HTTP, parsear requests,
  validar su forma y mapear errores a códigos HTTP.
- `server/services/`: implementar los casos de uso.
- `server/repositories/`: acceder a los archivos JSON.
- `server/domain/`: implementar reglas de negocio puras,
  sin importar fs, express ni repositorios.
- `shared/types.ts`: definir los tipos compartidos.
- `client/src/api/`: implementar las llamadas HTTP
  si una pantalla del cliente consume el endpoint.

Las rutas no deben acceder directamente a los repositorios.

## 3. Contrato de API

- Todos los endpoints deben estar bajo `/api`.
- Utilizar JSON.
- Nombrar los recursos en plural y kebab-case.
- Validar las entradas del usuario en el servidor.
- Devolver errores con el formato:
  `{ "error": "<mensaje en español>" }`.

Utilizar los códigos HTTP correspondientes:

- 200: operación exitosa.
- 201: recurso creado.
- 400: error de validación.
- 404: recurso inexistente.
- 409: conflicto de estado.

## 4. Convenciones del dominio

- Utilizar nombres de entidades y campos en español.
- Ejemplos: `mentoraId`, `horaInicio`, `estado`.
- Generar UUID v4 mediante `crypto.randomUUID()`
  para las entidades creadas por usuarios.
- Identificar habilidades y tipos de asesoría
  mediante códigos en snake_case.

## 5. Privacidad

Respetar el principio IV de
`.specify/memory/constitution.md`.

Al implementar un endpoint público:

- Construir una vista pública explícita.
- Seleccionar únicamente los campos permitidos.
- Escribir un test que compruebe la ausencia
  de datos privados en la respuesta.

## 6. Desarrollo mediante TDD

Consultar los tests existentes como referencia.

Seguir el ciclo Red-Green-Refactor:

1. Escribir primero los tests.
2. Ejecutarlos y comprobar que fallen por el motivo esperado.
3. Implementar el código necesario para que pasen.
4. Refactorizar cuando corresponda.
5. Volver a ejecutar los tests.

Ubicación de los tests:

- `tests/server/api/`: pruebas de endpoints con Supertest.
- `tests/server/domain/`: pruebas de reglas de negocio puras.

Los tests de API deben utilizar la aplicación Express
sin levantar un puerto de escucha y un DATA_DIR temporal.

Nunca leer ni modificar los archivos de `data/`
durante los tests.

## 7. Casos borde y calidad

Incluir al menos un caso borde relevante:

- Identificador inexistente o mal formado: 404,
  siguiendo el criterio de GET /api/mentoras/:id.
- Campo obligatorio faltante: 400.
- Conflicto de estado: 409, cuando corresponda.

Antes de finalizar, ejecutar:

- `npm test`
- `npm run lint`
- `npm run typecheck`

Todas las verificaciones deben pasar.

No utilizar any explícito, @ts-ignore o eslint-disable
sin una justificación en un comentario.

Informar los cambios realizados y los resultados
de las verificaciones.