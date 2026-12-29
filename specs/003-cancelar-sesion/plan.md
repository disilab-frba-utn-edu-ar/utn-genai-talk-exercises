# Plan de implementación — Cancelar una sesión de mentoría

**Rama Git** `ejercicios/jesi-gen-ai` · **Funcionalidad** 003-cancelar-sesion · **Fecha** 2026-12-28 · **Estado** Aprobado y cerrado por revisión humana

[Especificación vigente](spec.md) · [Checklist](checklists/requirements.md) · [Investigación](research.md) · [Modelo](data-model.md) · [Contrato](contracts/api.md) · [Guía de verificación](quickstart.md)

## Resumen

El colectivo recibe un enlace privado al confirmar una reserva. Puede consultar la sesión sin iniciar sesión y cancelarla si faltan al menos 24 horas. Una repetición autorizada y válida informa la cancelación anterior. La disponibilidad se deriva de las confirmadas. Quedan fuera el motivo, la recuperación, el correo, la autenticación de mentoras y la entrega retroactiva de enlaces.

El listado individual público se retira y el detalle anterior pasa a exigir credencial. El alta entrega un DTO específico. El cambio incompatible se detalla en el contrato. La opción B aprobada agrega una confirmación integrada en el detalle antes de enviar la cancelación (RF-10).

## Technical Context

**Language/Version**: TypeScript 5.9 y Node.js ≥22.12  
**Primary Dependencies**: Express 5, React 19, React Router 7 y Vite  
**Storage**: JSON local en DATA_DIR con un único proceso escritor  
**Testing**: Vitest, Supertest, Testing Library y validación posterior con Playwright MCP  
**Target Platform**: API Node y navegador móvil o de escritorio desde 375 px  
**Project Type**: Aplicación web en un repositorio  
**Performance Goals**: Disponibilidad correcta desde la primera consulta posterior. Sin objetivo de latencia inventado.  
**Constraints**: Operaciones síncronas acotadas, reloj del servidor, datos ficticios en pruebas, sin dependencias nuevas.  
**Scale/Scope**: Dos historias y un único proceso por directorio. La colección completa debe caber en memoria.

## Arquitectura y ubicación

| Ubicación | Responsabilidad prevista |
| --- | --- |
| shared/types.ts | Tipos de solicitudes y DTO ReservaCreada, DetalleSesion y ResultadoCancelacion. Pick solo para claves permitidas. El modelo con hash permanece en servidor. |
| server/app.ts y server/index.ts | Reloj inyectable, zona al arrancar, cabeceras y manejo seguro de errores. Conservar rutas de producto no afectadas. |
| server/routes/sesiones.ts | Leer Bearer, ID y JSON. Retirar GET de colección. Traducir resultados a HTTP sin acceder a repositorios. |
| server/services/sesiones.ts | Coordinar controles, credencial, reloj, referencias y decisión de dominio. Construir DTO explícitos sin expandir entidades. |
| server/repositories/index.ts y json-store.ts | Encapsular lectura vigente y reemplazo seguro compartidos por alta y cancelación. Solo persistir una decisión efectiva. |
| server/domain/ | Reglas puras de forma, elegibilidad y transición con tiempo recibido. Reutilizar fechas, horarios y superposición. Sin IO, Express ni dependencias ascendentes. |
| client/src/api/client.ts | Único acceso HTTP a través de client/src/api/. Enviar el secreto solo al detalle y PATCH correspondientes. |
| client/src/pages/, componentes y styles.css | Adaptar reserva y confirmación, añadir gestión y estados accesibles con React y CSS plano. |

El repositorio controla la ventana síncrona de modificación y recibe la decisión sobre los datos actuales sin importar servicios. El servicio autoriza antes de revelar información, evalúa la regla pura y selecciona la respuesta. La persistencia no decide cuándo cancelar. Ver [consistencia y tiempo](data-model.md).

## Recorrido de cliente

1. En /confirmacion usar memoria React común a reserva y confirmación. Mantener el resumen previo con datos ya ingresados y referencias locales, sin enviar contactos ni proyecto desde la API. No conservar la sesión completa ni la credencial en el historial. Separar el resumen de los controles del enlace.
2. Solo tras 201 mostrar enlace abrible y seleccionable, copia mediante botón y campo de solo lectura etiquetado. Advertir «Guardá este enlace privado antes de recargar. Quien lo tenga puede gestionar la reserva. No lo compartas. Si lo perdés, no podemos recuperarlo». Confirmar únicamente copia exitosa con role=status. Ante fallo ofrecer instrucciones y selección manual accesible.
3. La ruta directa /sesiones/{id} recibe el fragmento, lo captura una vez en memoria vinculada al ID y sustituye la entrada actual sin fragmento antes de nuevas solicitudes. No conservarlo en location.state. Evitar perderlo al repetir montajes de React o reutilizarlo entre reservas. Descartarlo al abandonar el flujo. Una recarga sin credencial debe indicar «Volvé a abrir el enlace privado que guardaste». No reconstruirlo desde el ID.
4. Gestionar carga, ausencia de enlace o datos, error genérico de acceso, error de red recuperable y éxito. Limpiar datos anteriores al cambiar de ID. Mostrar nombres, fecha y horario de Buenos Aires, estado y razón si no se puede cancelar. El reloj del dispositivo no decide. Abrir el enlace jamás cancela.
5. «Cancelar sesión» muestra en la página una sección con encabezado enfocable y descripción asociada. Mover allí el foco para anunciar «¿Querés cancelar esta sesión? Esta acción es irreversible y otro colectivo podrá reservar el horario». Sin PATCH, navegación ni cambio persistente. Usar botones nativos con foco visible, «Conservar mi reserva» primero y «Confirmar cancelación» después. Tab y Mayús+Tab permiten recorrerlos sin encerrar el foco. Conservar cierra el aviso, restaura el foco al botón inicial y no envía nada.
6. Solo «Confirmar cancelación» inicia PATCH. Es un estado local de interfaz, sin campo adicional. El servidor comprueba de nuevo autorización y estado. Si ya se canceló aplica RF-05, y si sigue confirmada evalúa inicio, fin y plazo al procesar. Al solicitar cancelación impedir doble envío local y comunicar progreso. Distinguir «Sesión cancelada» de «La sesión ya estaba cancelada». Ante 409 actualizar el detalle y explicar el vencimiento, inicio o fin. Si se pierde la respuesta permitir reconsulta o reintento. No anunciar éxito sin respuesta. Acciones por teclado, foco visible y foco en el resultado si desaparece el botón, errores anunciados, buen contraste, instrucciones legibles y enlace contenido a 375 px. Ante rechazo enfocar el aviso actualizado, sin exponer detalles si falta autorización.

## Pruebas y trazabilidad

Para cada comportamiento, escribir la prueba, comprobar el fallo esperado, implementar el mínimo y refactorizar en verde. Pruebas futuras con datos exclusivamente ficticios. No registrar cuerpos completos ni secretos en fallos. La matriz emplea los números vigentes de cada historia.

| RF | Escenarios | CE | Evidencia prevista |
| --- | --- | --- | --- |
| RF-01 | H1.1, H1.2, H1.10, H1.13, H1.14, H1.15 | CE-01, CE-06 | Alta, claves exactas del DTO, credenciales independientes, advertencia y ambas vías de copia. |
| RF-02 | H1.7, H1.9, H1.10, H1.11, H1.12, H1.22 | CE-01, CE-07 | ID solo, enlace ajeno, acceso con enlace completo, no divulgación, ausencia de listado y errores uniformes. |
| RF-03 | H1.3, H1.5, H1.6, H1.16, H2.3 | CE-03, CE-04 | Consulta y escritura separadas por el vencimiento. Verificar igualdad y ±1 ms. |
| RF-05 | H1.3, H1.4, H1.17, H1.18, H1.19, H1.22, H1.25, H2.4 | CE-02, CE-07, CE-08 | Exclusión del motivo, formato, reintentos, simultaneidad y reserva posterior. |
| RF-06 | H1.19, H2.1, H2.2, H2.3, H2.4 | CE-04, CE-07 | Disponibilidad derivada, restricciones previas y persistencia consistente. |
| RF-07 | H1.8, H1.14, H1.15, H1.23, H1.24 | CE-05, CE-06, CE-11 | Teclado, copia manual, anuncios, foco, contraste y ancho móvil. |
| RF-08 | H1.20, H1.21 | CE-08 | Inicio y fin exactos, detalle accesible y rechazo sin cambios. |
| RF-10 | H1.3, H1.6, H1.8, H1.9, H1.19, H1.23, H1.24, H1.25 | CE-02, CE-03, CE-05, CE-07, CE-11 | Confirmación integrada, conservación sin envío, controles vigentes al confirmar. |

- **Dominio** en tests/server/domain. Fijar instantes, medianoche local y reloj del dispositivo divergente. Comprobar estados sin IO.
- **API y persistencia** en tests/server/api. Supertest con DATA_DIR temporal aislado, catálogos ficticios y reloj controlado. No copiar reservas reales al preparar fixtures. Verificar permisos, DTO, claves inesperadas, caché, errores y registros sanitizados. Simular fallo antes del reemplazo y comprobar que el original sigue íntegro. Dos PATCH válidos concurrentes deben producir dos respuestas satisfactorias distintas y una escritura. Intercalar alta y cancelación sin pérdida de datos ni superposición. Probar también dos altas al mismo horario.
- **Regresión del ejercicio 2.** Adaptar sesiones.test.ts para retirar el 200 anónimo y probar detalle autorizado, listado retirado y nueva respuesta de alta. En superposicion.test.ts comprobar el archivo temporal en lugar de usar el listado. Mantener cobertura de validaciones, contactos, catálogos, horarios y registros históricos.
- **Cliente** en tests/client. Testing Library para estados, navegación, pérdida del enlace al recargar, copia fallida y gestión del foco. Playwright MCP posterior según [quickstart](quickstart.md). Con datos ficticios verificar cero PATCH al abrir o conservar, uno al confirmar, foco de ida y vuelta, rechazo tras vencer el plazo y resultado idempotente si otra pestaña canceló.

## Constitution Check

[Constitution v2.0.0](../../.specify/memory/constitution.md). Revisión inicial de investigación y segunda evaluación sobre el diseño final. Los controles evalúan el diseño. La ejecución funcional corresponde a Implement.

| Principio | Antes del diseño | Después del diseño |
| --- | --- | --- |
| I · Test-first | Exigir rojo antes de cambios | Compatible. Matriz por capas, reloj fijo y datos temporales. |
| II · Capas | Conservar dominio puro | Compatible. HTTP, coordinación, IO y reglas separados. |
| III · API | Revisar contrato anterior | Compatible. JSON, plural, errores en español, validación de servidor y 400/404/409. |
| IV · Privacidad | Listado y detalle públicos incompatibles | Compatible en diseño. Se retira listado, se comprueba autorización, se limita cada respuesta y se excluye el motivo. |
| V · Identificadores | Preservar UUID y códigos | Compatible. UUID v4 de servidor separado del secreto y catálogos snake_case. |
| VI · Cliente liviano | Respetar stack existente | Compatible. API centralizada, estados remotos, React y CSS sin nuevas librerías. |
| VII · Accesibilidad | Exigir teclado y 375 px | Compatible. Etiquetas, foco, contraste, anuncios, ambas opciones de confirmación, retorno del foco y copia manual verificables. |
| VIII · Calidad | Preservar controles | Compatible. Sin any explícito, @ts-ignore ni eslint-disable injustificados. Exigir pruebas, lint y typecheck en verde. |

## Complejidad y límites

Sin excepciones a la constitution propuestas. El diseño requiere un único escritor y acepta el riesgo de transferencia o pérdida del enlace. Los riesgos de fallos de persistencia y transporte están documentados en el modelo y el contrato. Quedan pendientes la revisión humana y la validación futura del comportamiento.
