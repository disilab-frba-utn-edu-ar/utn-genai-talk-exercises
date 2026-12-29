# Contrato HTTP — Cancelar una sesión

Diseño para [003](../plan.md). JSON en /api. Solo los campos enumerados integran cada DTO. Los nombres de propiedades y valores de resultado son parte del contrato.

## Cambio incompatible con el ejercicio 2

El [contrato base](../../001-reservar-sesion/contracts/api.md) permitía consultar sesiones sin credencial. Se retira GET /api/sesiones con o sin filtros (404, «Recurso no encontrado»). GET por ID exige Bearer. POST deja de devolver la entidad completa. Migrar cliente y pruebas juntos. No mantener alias públicos, listados alternativos ni acceso por ID a registros históricos. Se conservan catálogos, perfiles públicos sin contactos y GET /api/mentoras/:id/disponibilidad con sus filtros actuales.

## POST /api/sesiones

Conservar entrada NuevaSesion del contrato base. Campos de texto mentoraId, tipoAsesoriaId, colectivoId, proyecto, contactoNombre, contactoEmail, fecha y horaInicio. Conservar validación previa, referencias, duración y reglas de negocio. Descartar claves desconocidas mediante selección explícita como en el alta actual. Nunca aceptar valores externos de gestión.

**201 · ReservaCreada.** Campos exactos id, mentoraId, tipoAsesoriaId, fecha, horaInicio, horaFin, estado (confirmada) y credencialGestion (Base64URL, una entrega). Todos son cadenas. El cliente construye el enlace con el origen confiable de la aplicación y la ruta /sesiones/{id}#acceso={credencial}. Sin secretos en Location. Errores existentes 400 para validación, 404 para referencias ausentes y 409 para superposición. No devolver la credencial si falla la escritura.

## GET /api/sesiones/:id

Sin cuerpo. Requiere Authorization: Bearer {credencial}. Acceso de solo lectura. **200 · DetalleSesion** contiene solo id, mentoraNombre, tipoAsesoriaNombre, fecha, horaInicio, horaFin, estado y situacion, todos de texto. Resolver nombres desde las referencias existentes. Los horarios corresponden a Buenos Aires. Estado es confirmada o cancelada. Situacion toma uno de los valores del [modelo](../data-model.md). Solo cancelable habilita la acción. El cliente muestra la razón en español para plazo_vencido, en_curso, finalizada o cancelada. Nunca devuelve el secreto.

## PATCH /api/sesiones/:id

En la interfaz, abrir la confirmación o conservar la reserva no envía PATCH. Solo confirmar lo envía. Este paso local no agrega campos ni sustituye controles del servidor. Cada PATCH se evalúa sobre la sesión vigente conforme al orden de errores indicado más abajo.

Misma autorización. Content-Type application/json. Cuerpo completo permitido:

```json
{"estado":"cancelada"}
```

Exigir objeto con exactamente esa clave y valor. Rechazar cuerpo ausente, JSON inválido, nulo, arrays, otros estados y toda clave adicional, incluido motivo, también en reintentos. El rechazo es estructural, sin interpretar ni conservar el valor recibido.

**200 · ResultadoCancelacion.** Tres campos de texto. El ID corresponde a la reserva original. Se muestran dos respuestas alternativas con un UUID ficticio.

```json
{"id":"00000000-0000-4000-8000-000000000001","estado":"cancelada","resultado":"cancelada"}
```

```json
{"id":"00000000-0000-4000-8000-000000000001","estado":"cancelada","resultado":"ya_cancelada"}
```

La primera confirma una transición persistida. La segunda informa que ya ocurrió, sin cambios y sin límite temporal. Si llegan dos solicitudes válidas sobre una reserva cancelable y ambas se completan, una obtiene cada resultado.

## Prioridad de errores y privacidad

Formato uniforme de error con una sola propiedad, por ejemplo `{"error":"Sesión no encontrada"}`. Ningún mensaje incorpora material recibido.

| Orden | Condición | HTTP y texto |
| --- | --- | --- |
| 1 | Formato general inválido de PATCH, incluso con ID inexistente o sin autorización | 400 «Solicitud de cancelación inválida» sin leer la reserva. JSON ilegible puede conservar el 400 general «El cuerpo de la solicitud no es JSON válido» para cualquier ID. |
| 2 | GET o PATCH bien formado con ID inválido o desconocido, sin hash, sin Bearer o credencial incorrecta, mal formada o ajena | 404 «Sesión no encontrada» idéntico en cuerpo, código y cabeceras de protección. |
| 3 | PATCH autorizado de sesión cancelada | 200 ya_cancelada antes de evaluar el tiempo. |
| 4 | PATCH autorizado sobre confirmada finalizada, iniciada o fuera de plazo | 409 «La sesión ya finalizó», «La sesión ya comenzó» o «No se puede cancelar porque faltan menos de 24 horas para el inicio», según corresponda. |
| — | Fallo interno inesperado | 500 «Error interno del servidor» sin detalles. |

Para igual defecto de formato la respuesta debe ser independiente del ID y del estado. Ni la consulta previa ni una interfaz desactualizada sustituyen la comprobación en PATCH. Probar las combinaciones de ID, estado y credencial, incluidos errores del analizador JSON.

## Protección transversal

- Usar HTTPS en todo el recorrido salvo desarrollo local en loopback. Construir el enlace solo para el origen confiable, sin redirecciones con secretos. Enviar Bearer únicamente a la API propia. Nada de credenciales en ruta, query, cookies o almacenamiento web.
- Cache-Control: no-store en creación, detalle, cancelación y errores asociados. Evitar reusar disponibilidad obsoleta tras cancelar. Referrer-Policy: no-referrer en documentos de confirmación y gestión desde la respuesta inicial y en la API. Sin recursos de terceros que reciban el enlace.
- Construir cada respuesta propiedad por propiedad. Excluir hash, proyecto, contactos, datos de otras reservas y toda credencial salvo la entrega en 201. Nunca propagar el cuerpo, el registro interno ni una excepción completa.
- Registros propios y del proxy limitados a operación, plantilla de ruta, código y categoría. Excluir URLs completas, parámetros, encabezados, cuerpos, contactos, secretos y excepciones crudas. No incluir estos datos en trazas, errores de pruebas, capturas ni informes. No modificar ni limpiar logs históricos.
