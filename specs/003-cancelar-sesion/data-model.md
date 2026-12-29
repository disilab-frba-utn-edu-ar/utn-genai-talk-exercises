# Modelo de datos — Gestión de una sesión

[Plan](plan.md) · [Contrato](contracts/api.md) · [Especificación](spec.md)

## Registro interno en DATA_DIR/sesiones.json

Una sesión pertenece a un colectivo, una mentora y un tipo de asesoría. Cada uno puede intervenir en varias sesiones. Las relaciones y datos privados existentes se conservan.

| Campo | Forma y reglas |
| --- | --- |
| id | UUID v4 de servidor inmutable. Independiente de la credencial. |
| mentoraId, colectivoId | Referencias existentes por UUID. |
| tipoAsesoriaId | Código snake_case. La mentora debe cubrir al menos una habilidad requerida. |
| proyecto | Texto existente de 10 a 500 caracteres. Nunca en DTO de gestión. |
| contactoNombre, contactoEmail | Texto requerido y correo válido. Privados. |
| fecha | Fecha civil válida AAAA-MM-DD en Buenos Aires. |
| horaInicio, horaFin | HH:MM. El servidor calcula el fin a partir de la duración. Intervalo dentro de la disponibilidad semanal. |
| estado | Únicamente confirmada o cancelada. |
| credencialGestionHash | Opcional en registros históricos y obligatorio para nuevas altas. SHA-256 representado por 64 dígitos hexadecimales minúsculos. Solo servidor. |

Mantener el campo sensible en un tipo interno del servidor que extienda los datos persistibles. Los tipos intercambiados viven en shared/types.ts. No hay entidad de cancelación, motivo, disponibilidad persistida, secreto original ni nuevos estados. Las altas no admiten asignación externa de ID, estado, fin o hash.

## Ciclo de la credencial

Generar 32 bytes independientes mediante crypto.randomBytes en cada alta. Codificar en Base64URL canónico sin relleno (43 caracteres). Calcular SHA-256 sobre los **32 bytes originales**. Solo tras persistir correctamente, responder una vez con la representación Base64URL. No reconstruir el secreto. Si se pierde la respuesta tras el guardado, la reserva puede quedar confirmada sin enlace recuperable.

Al recibir Bearer exigir representación canónica, longitud y alfabeto exactos. Decodificar, comprobar la recodificación y calcular el mismo resumen. Comparar dos buffers de 32 bytes con crypto.timingSafeEqual. Usar un resumen ficticio de longitud fija si falta la sesión o el hash y denegar siempre en esos casos. Validar el formato del hash antes de convertirlo. Minimizar diferencias observables sin prometer tiempos idénticos. Mantener el hash al cancelar para futuras consultas y reintentos.

Un registro sin hash sigue siendo legible internamente. Si está confirmado, participa en disponibilidad y superposición. Nunca habilitar acceso por ID ni generar o entregar credenciales retroactivas. Sin migración masiva.

## Tiempo y transición

Al iniciar la API y los entornos de prueba fijar TZ=America/Argentina/Buenos_Aires antes de importar módulos que crean fechas. Verificar el huso efectivo y sus instantes de referencia, aceptando alias IANA equivalentes. Construir inicio y fin desde componentes civiles locales validados. Evitar interpretar la fecha sola como medianoche UTC. Aplicar la misma referencia a creación y disponibilidad.

La política de dominio recibe instantes explícitos. El servicio toma una lectura del reloj por operación sobre el estado vigente. La vista puede quedar desactualizada y nunca autoriza una escritura. Para GET y PATCH válidos y autorizados se evalúa en este orden.

| Condición | Situación derivada en GET | PATCH | Escritura |
| --- | --- | --- | --- |
| Ya cancelada, cualquier fecha | cancelada | 200 ya_cancelada | Ninguna |
| Confirmada, ahora ≥ fin | finalizada | 409 | Ninguna |
| Confirmada, inicio ≤ ahora < fin | en_curso | 409 | Ninguna |
| Confirmada, 0 < inicio − ahora < 86 400 000 ms | plazo_vencido | 409 | Ninguna |
| Confirmada, inicio − ahora ≥ 86 400 000 ms | cancelable | 200 cancelada | Solo estado pasa a cancelada |

Sin redondear. La situación es informativa y no se persiste. Una nueva reserva del mismo intervalo conserva su propio ID y hash.

## Consistencia del archivo

Un único proceso escritor por DATA_DIR en almacenamiento local. No iniciar réplicas, procesos de seed ni editores concurrentes sobre la misma carpeta. El repositorio ofrece una operación síncrona sobre la colección vigente. El servicio aporta la decisión de negocio usando dominio puro. Ninguna pausa asíncrona entre lectura y reemplazo.

1. Releer la colección completa dentro de la operación. Si la lectura o el formato fallan, abortar sin sustituir por una colección vacía.
2. En alta, verificar referencias, compatibilidad, duración, fecha futura, disponibilidad y superposición contra esa colección antes de añadir. En cancelación, ubicar por ID, autorizar y decidir según la tabla. Rechazo o repetición termina sin escritura.
3. Construir la colección resultante conservando todos los demás registros. Escribir completo en un temporal exclusivo, de nombre único, con permisos restringidos y en el mismo directorio. Completar escritura, sincronizar y cerrar antes de reemplazar el destino por renombrado. Nunca borrar el original como paso intermedio.
4. Si falla antes del reemplazo, conservar el original, gestionar solo el temporal propio y responder error genérico. Comunicar éxito efectivo únicamente después del reemplazo. Si se pierde la respuesta al PATCH, repetir es seguro.

El reemplazo reduce archivos parciales en sistemas que soportan esa operación. No da aislamiento entre procesos ni garantiza supervivencia ante corte eléctrico o pérdida de metadatos del directorio. Una caída puede dejar temporales privados. El costo de lectura y reescritura crece con la colección. Si se requiere más de un escritor habrá que revisar la persistencia.
