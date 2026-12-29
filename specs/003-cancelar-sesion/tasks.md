# Tareas — 003 Cancelar una sesión de mentoría

Base aprobada por revisión humana de [Plan](plan.md), [especificación](spec.md), [investigación](research.md), [modelo](data-model.md), [contrato](contracts/api.md) y [guía](quickstart.md). Rutas desde la raíz. Fase 1 en revisión humana. T001 (GENAI-5) y T002 (GENAI-6) ejecutadas, pendientes de aprobación. T003 a T039 sin iniciar.

Para Jira usar 003-Tnnn como clave de referencia, fase e historia como agrupación, texto como objetivo y aceptación, y «Depende de» como lista exhaustiva de bloqueos directos. Los demás IDs indican verificaciones o referencias, nunca bloqueos adicionales. Adjuntar solo resultados sanitizados. [P] permite simultaneidad dentro de la misma tanda una vez satisfechos los bloqueos. Sin [P], seguir el orden.

En cada RED escribir y ejecutar primero la prueba específica con Vitest, comprobar el fallo por la conducta esperada y registrar el resultado sin datos privados. Una regresión ya verde queda como protección, sin forzar fallos artificiales. GREEN exige el mínimo cambio y volver a ejecutar sus pruebas. REFACTOR exige repetirlas después de simplificar. Si aparece otra conducta, volver a RED. Nunca pasar a producción con pruebas pendientes. Para cada GREEN ejecutar el subconjunto indicado y todas las regresiones compatibles que afecte. Separar en el informe los RED previstos de tareas posteriores sin desactivar pruebas ni relajar aserciones. Ningún fallo nuevo ajeno al RED previsto permite cerrar la tarea.

| Cierre tras refactorizar | Evidencia obligatoria en verde |
| --- | --- |
| T007 | T003 y T004, arranque y regresiones de reserva de la base compartida. |
| T020 | T008 a T014 completas, incluidos contratos migrados, errores y protecciones. Repetir T003 y T004. |
| T029 | T021 a T024 completas, navegación, resumen anterior y confirmación integrada. |
| T035 | T030, T031 y T032, concurrencia, altas y regresiones de disponibilidad y perfiles. |
| T039 | Todas las suites, controles de calidad y resultados por escenario de T036, T037 y T038. Identificar cualquier comprobación pendiente sin declararla aprobada. |

## Fase 1 — Preparación

- [ ] T001 Verificar rama de grupo, alcance de specs/003-cancelar-sesion/plan.md y línea base de package.json con npm test, npm run lint y npm run typecheck. Registrar advertencias previas y detenerse ante fallos nuevos. **Depende de** ninguna.
- [ ] T002 revisar tests/server/api/helpers.ts y tests/client/fixtures.ts para aislar DATA_DIR temporal por prueba, reloj controlable y colectivos ficticios. Verificar que datos, credenciales y trazas no alcancen data/ ni evidencias compartidas. **Depende de** T001.

## Fase 2 — Base compartida obligatoria

- [ ] T003 [P] RED en tests/server/repositories/json-store.test.ts, comprobar lectura vigente entre operaciones, cero escritura sin cambio y conservación del original ante fallo de escritura, sincronización o reemplazo. Simular lectura fallida, JSON inválido y raíz que no sea una colección. Exigir aborto sin sustituir por vacío, sin alterar bytes ni archivos ajenos. **Depende de** T002.
- [ ] T004 [P] RED en tests/server/domain/fechas.test.ts, comprobar instantes de Buenos Aires con reloj fijo, cambio de día y host en otra zona. Verificar el huso efectivo, incluidos alias IANA equivalentes, antes de importar módulos de fechas y probar los instantes que deben compartir alta, disponibilidad, detalle y PATCH. **Depende de** T002.
- [ ] T005 GREEN en server/repositories/json-store.ts y server/repositories/index.ts, encapsular lectura, decisión y escritura síncronas para un único escritor, temporal en el mismo directorio, sincronizar, cerrar, reemplazar y retirar solo el temporal propio ante fallo. Abortar ante lectura o formato inválido. Exigir temporal exclusivo de nombre único y permisos restringidos, sin borrar antes el destino. Pasar T003. **Depende de** T003, T004.
- [ ] T006 GREEN en server/domain/fechas.ts, server/index.ts y server/app.ts, fijar America/Argentina/Buenos_Aires al arranque e inyectar reloj del servidor pasando instantes al dominio puro. Verificar también el arranque en pruebas. Configurar TZ antes de importar módulos que construyan fechas tanto en API como en pruebas. Verificar T004 en arranque y dominio. Comprobar la integración del reloj con las operaciones en T016, T017, T018 y T033. **Depende de** T005.
- [ ] T007 REFACTOR en server/repositories/index.ts y server/domain/fechas.ts, aislar IO y eliminar duplicación sin cambiar el alta existente. Repetir T003 y T004 y regresiones de reservas antes de habilitar historias. **Depende de** T006.

## Fase 3 — [US1] Consultar y cancelar la sesión reservada (P1)

Objetivo independiente con una reserva ficticia y reloj fijo. Obtener enlace, consultar, conservar o cancelar y repetir sin otra transición. No requiere volver a reservar.

### RED de dominio y contratos

- [ ] T008 [P] [US1] RED en tests/server/domain/cancelacion.test.ts, cubrir 25 h, 24 h exactas y ±1 ms, 23 h 59, inicio y fin inclusivos de sus respectivas situaciones, estado cancelado prioritario y transición sin mutar la entrada. **Depende de** T007.
- [ ] T009 [P] [US1] RED en tests/server/api/sesiones.test.ts, migrar aserciones de entidad completa al DTO 201 exacto, probar dos altas independientes, descarte de gestión externa, hash sin secreto en disco, históricos sin hash, errores anteriores y fallo sin entrega. En este archivo migrar también todas las expectativas anónimas reemplazadas de listado y detalle a 404 y detalle autorizado mínimo. Conservar filtros compatibles de disponibilidad, referencias, conflictos y privacidad. Separar casos de alta, lectura y errores transversales. Probar el alta con la misma referencia temporal que T004. Verificar UUID v4, secreto canónico distinto por reserva, SHA-256 hexadecimal calculado sobre los 32 bytes originales y ninguna credencial en Location o al fallar. **Depende de** T007.
- [ ] T010 [P] [US1] RED en tests/server/api/detalle.test.ts, exigir 404 de colección con y sin filtros, detalle 200 con claves exactas y situaciones del modelo, acceso por enlace completo sin login y 404 uniforme ante ID solo, inexistente, histórico o secreto ajeno incluso en canceladas. Complementar la migración de T009 sin editar su archivo. Probar alfabeto, longitud, relleno, recodificación no canónica, hash ausente o malformado y credencial cruzada entre dos reservas del mismo colectivo. Comparar cuerpo y código, y en T013 las cabeceras. **Depende de** T007.
- [ ] T011 [P] [US1] RED en tests/server/api/cancelacion.test.ts, cruzar formato, ID, Bearer y estado según contracts/api.md. Exigir 400 para JSON roto, tipos, estado incorrecto o extras incluido motivo aun en reintentos, 404 uniforme sin permiso, 409 explicado al vencer tras GET o al iniciar o terminar, 200 cancelada y ya_cancelada incluso tras el fin. Verificar disco sin efectos indebidos. Comprobar el caso de enlace completo en otro navegador sin login, los límites de T008 en la API con reloj fijo y también esos rechazos en PATCH, hash inalterado tras cancelar, detalle posterior autorizado, ausencia de motivo incluso en disco y una única lectura del reloj al decidir sobre la confirmada. Separar JSON ilegible de errores de forma. **Depende de** T007.
- [ ] T012 [P] [US1] RED en tests/server/api/concurrencia.test.ts, lanzar dos PATCH válidos simultáneos sobre la misma sesión, contar una escritura y dos resultados distintos, simular fallo de persistencia y verificar JSON intacto y reintento recuperable. Comparar disponibilidad con la de una única cancelación. Separar la conservación del archivo de la respuesta genérica de T013. **Depende de** T007.
- [ ] T013 [P] [US1] RED en tests/server/api/privacidad.test.ts, comprobar cabeceras, mensajes españoles y ausencia de datos privados en DTO, logs y errores 400/404/409/500 con marcadores ficticios y aserciones booleanas sin volcar valores. Incluir JSON ilegible, hash, enlaces, cabeceras y excepciones. Comparar códigos, cuerpos y cabeceras entre IDs para el mismo defecto, sin registrar valores. **Depende de** T007.
- [ ] T014 [P] [US1] RED de regresión en tests/server/api/superposicion.test.ts, reemplazar inspecciones mediante GET público por lectura del JSON temporal y probar altas simultáneas incompatibles con un solo 201 y un 409. **Depende de** T007.

### GREEN y REFACTOR del servidor

- [ ] T015 [US1] GREEN en shared/types.ts, server/repositories/index.ts y server/domain/cancelacion.ts, separar DTO y registro interno con credencialGestionHash opcional, validar forma exacta del PATCH y resolver situación y transición puras según data-model.md. Pasar T008. **Depende de** T008, T009, T010, T011, T012, T013, T014.
- [ ] T016 [US1] GREEN en server/services/sesiones.ts y server/routes/sesiones.ts, crear sobre estado vigente conservando validaciones y UUID, generar 32 bytes aleatorios seguros, guardar solo SHA-256 hexadecimal de los bytes y entregar Base64URL sin relleno una vez en DTO 201 explícito. Pasar alta de T009 y T014, incluida persistencia fallida sin entrega. Reservar lectura para T017 y mensajes y cabeceras transversales para T019. **Depende de** T015.
- [ ] T017 [US1] GREEN en server/routes/sesiones.ts y server/services/sesiones.ts, retirar listado, verificar Bearer canónico de 43 caracteres y hash con comparación segura de igual longitud antes de divulgar datos, resolver nombres y construir DetalleSesion campo a campo. Pasar lectura de T009 y T010 en cuerpo y código. Validar alfabeto y recodificación idéntica sin relleno, calcular SHA-256 de los bytes originales y verificar formato del hash antes de convertir. Usar crypto.timingSafeEqual con dos buffers de 32 bytes y resumen ficticio fijo cuando falte registro o hash, denegando siempre en esos casos y ante hash inválido. Reutilizar en T018. **Depende de** T016.
- [ ] T018 [US1] GREEN en server/services/sesiones.ts, server/services/errores.ts y server/routes/sesiones.ts, aplicar PATCH con formato previo a lectura, autorización, estado y hora vigentes en operación consistente. Devolver 200 con id, estado y resultado diferenciado sin reescribir repeticiones. Pasar T011 para JSON legible y T012 para transición, persistencia y reintento. Cerrar parser y errores internos en T019. Mantener hash y cambiar solo estado. Ignorar el plazo únicamente si ya está cancelada y supera formato y autorización. **Depende de** T017.
- [ ] T019 [US1] GREEN en server/app.ts y server/index.ts, asegurar no-store y no-referrer, errores uniformes incluso del parser y registros limitados a operación, ruta parametrizada, código y categoría. Pasar T013, JSON ilegible de T011 y protecciones y errores pendientes de T009, T010 y T012. Ejecutar toda la API de US1. **Depende de** T018.
- [ ] T020 [US1] REFACTOR en server/services/sesiones.ts y server/routes/sesiones.ts, compartir autorización y proyecciones explícitas sin expandir registros ni confiar solo en Omit. Repetir T008–T014 y revisar separación de capas. **Depende de** T019.

### Cliente y confirmación integrada

- [ ] T021 [P] [US1] RED en tests/client/ReservaPage.test.tsx, probar ausencia de enlace pendiente o fallido, entrega exclusiva al confirmar, advertencias de privacidad, pérdida y recarga, apertura, copia anunciada y selección manual ante fallo. **Depende de** T020.
- [ ] T022 [P] [US1] RED en tests/client/Navegacion.test.tsx, probar ingreso por fragmento, eliminación inmediata, memoria efímera, recarga sin acceso por ID y ausencia de secretos en history.state, almacenamiento web y navegación externa. Comprobar montajes repetidos, limpieza al salir o cambiar de ID y ausencia de datos previos durante la carga. **Depende de** T020.
- [ ] T023 [P] [US1] RED en tests/client/GestionSesion.test.tsx, probar carga, vacío, error, detalle y cinco situaciones, reloj local incorrecto, teclado, foco del aviso irreversible y retorno al conservar, cero PATCH al abrir o conservar, confirmación única, vencimiento, permiso perdido y segunda pestaña. Excluir motivo. Simular pérdida de respuesta tras escritura, sin anunciar éxito, y reconsulta o reintento con resultado ya_cancelada. Ante 409 actualizar detalle y enfocar aviso. Ante autorización perdida ocultar datos. Verificar las dos consecuencias anunciadas y foco en el resultado. **Depende de** T020.
- [ ] T024 [P] [US1] RED en tests/client/api.test.ts y tests/client/documento.test.ts, exigir no-referrer desde la respuesta HTML inicial de ambas páginas en Vite y verificar GET y PATCH al origen propio con Bearer limitado a la reserva, cuerpo exacto, sin redirección de secreto, sin reutilizar respuestas privadas ni exponer errores crudos. Verificar también ausencia de credencial en ruta, query, cookies y solicitudes a terceros. **Depende de** T020.
- [ ] T025 [US1] GREEN en vite.config.ts y client/src/api/client.ts, aplicar no-referrer en las respuestas iniciales de desarrollo y preview, tipar alta, detalle y cancelación, encapsular fetch, aplicar restricciones de T024 y distinguir resultados y errores del contrato. Pasar T024. **Depende de** T021, T022, T023, T024.
- [ ] T026 [US1] GREEN en client/src/App.tsx, client/src/pages/ReservaPage.tsx y client/src/pages/ConfirmacionPage.tsx, construir enlace confiable /sesiones/{id}#acceso={credencial} solo tras 201, conservar en memoria, advertir que no se comparta ni se puede recuperar y ofrecer apertura y copia accesibles con alternativa manual. Pasar entrega y copia de T021 hasta el destino del enlace. Verificar navegación integrada en T027. Preservar el resumen mediante referencias locales, enlace completo seleccionable y etiquetado, role=status solo en éxito y aviso de guardarlo antes de recargar. **Depende de** T025.
- [ ] T027 [US1] GREEN en client/src/App.tsx y client/src/pages/GestionSesionPage.tsx, consumir y retirar fragmento sin persistirlo, aislar por ID y orientar tras recarga. Renderizar detalle, estados remotos y motivos de bloqueo según servidor. Pasar T021 y T022 completas y lectura de T023. Capturar antes de pedir datos, resistir remontajes y descartar secreto y detalle al salir o cambiar de reserva. **Depende de** T026.
- [ ] T028 [US1] GREEN en client/src/pages/GestionSesionPage.tsx y client/src/styles.css, enfocar aviso integrado de irreversibilidad y posible nueva reserva, ofrecer primero «Conservar mi reserva» con retorno de foco y luego «Confirmar cancelación». Solo confirmar envía PATCH. Bloquear doble envío, anunciar resultados o rechazo y mantener foco visible, contraste y adaptación a 375 px. Pasar T023. Si se pierde la respuesta, permitir reconsulta o reintento sin afirmar éxito. Actualizar y enfocar el aviso ante 409 o el resultado al desaparecer el botón. Retirar datos ante pérdida de autorización. **Depende de** T027.
- [ ] T029 [US1] REFACTOR en client/src/pages/GestionSesionPage.tsx y client/src/pages/ConfirmacionPage.tsx, simplificar estados y anuncios sin dependencias nuevas. Repetir T021–T024, navegación y altas previas. Verificar el objetivo independiente de US1. **Depende de** T028.

## Fase 4 — [US2] Volver a ofrecer el horario (P1)

Objetivo independiente con sesiones preparadas en JSON temporal. Solo las confirmadas bloquean. La primera consulta refleja las restricciones vigentes. La comprobación integrada usa la API de US1.

- [ ] T030 [P] [US2] RED en tests/server/domain/horarios.test.ts y tests/server/domain/superposicion.test.ts, contrastar cancelada y confirmada histórica sin hash, solapamientos, duración, límites de jornada y filtros del modelo. Conservar las reglas ya verdes. **Depende de** T007.
- [ ] T031 [P] [US2] RED en tests/server/api/mentoras.test.ts, consultar GET /api/mentoras/:id/disponibilidad antes y después de cambiar la reserva ficticia, exigir datos vigentes sin caché obsoleta, exclusión de horarios pasados o incompatibles, filtros preservados y cero información de la reserva previa. **Depende de** T007.
- [ ] T032 [US2] RED de integración en tests/server/api/reasignacion.test.ts, cancelar y volver a reservar en primera consulta con otro colectivo. Intercalar altas y cancelaciones, comparar con ambos órdenes seriales válidos, repetir la antigua tras reasignación y comprobar que ni rechazo por plazo ni reintento liberan otra plaza. **Depende de** T020, T030, T031.
- [ ] T033 [US2] GREEN en server/domain/horarios.ts, server/domain/superposicion.ts, server/services/mentoras.ts y server/routes/mentoras.ts, verificar derivación desde confirmadas vigentes y corregir solo fallos demostrados de filtrado o caché. No persistir disponibilidad. Pasar T030 y T031. **Depende de** T032.
- [ ] T034 [US2] GREEN en server/services/sesiones.ts y server/repositories/index.ts, verificar alta y cancelación sobre la última colección por ID, sin sobrescribir una nueva reserva. Ajustar solo ante RED de T032 y repetir T012 y T014. **Depende de** T033.
- [ ] T035 [US2] REFACTOR en server/services/mentoras.ts y server/domain/horarios.ts, revisar reutilización sin duplicar reglas. Repetir T030–T032 y regresión de catálogos, perfiles y disponibilidad. Si todo estaba verde, registrar evidencia sin modificaciones. **Depende de** T034.

## Fase 5 — Validación transversal

- [ ] T036 auditar client/index.html, vite.config.ts y server/app.ts con specs/003-cancelar-sesion/contracts/api.md. Comprobar HTTPS salvo loopback, origen, caché, referencias desde primera respuesta, terceros y registros propios y del proxy. Documentar controles externos no verificables y bloquear divulgaciones. Exigir no-store en alta, detalle, PATCH y errores asociados, no-referrer en documentos iniciales y API, sin secretos en redirecciones, recursos externos, historial persistido ni evidencias. Limitar logs propios y del proxy a operación, plantilla de ruta, código y categoría. **Depende de** T029, T035.
- [ ] T037 ejecutar con Playwright MCP specs/003-cancelar-sesion/quickstart.md en entorno ficticio aislado. Reservar, copiar, abrir, conservar sin envío, confirmar en dos pestañas, comprobar resultado repetido, reasignar y verificar que la primera reserva no altera la segunda. Contrastar acceso sin credencial sin capturar URLs, contenido privado ni trazas. Seguir la separación de relojes de quickstart.md, sin controles públicos ni cambios del reloj del equipo. Registrar por separado resultados reales y simulados. **Depende de** T036.
- [ ] T038 verificar con Playwright MCP client/src/styles.css y client/src/pages/GestionSesionPage.tsx a 375 px y escritorio. Recorrer solo con teclado, simular copia fallida, comprobar etiquetas, anuncios, foco, contraste, ausencia de scroll horizontal y aviso de plazo vencido. Registrar solo conteos y resultados. **Depende de** T037.
- [ ] T039 ejecutar npm test, npm run lint y npm run typecheck de package.json, comparar con T001 y revisar los ocho principios de .specify/memory/constitution.md. Contrastar cada CE de specs/003-cancelar-sesion/spec.md con resultados medidos y elevar desvíos antes de solicitar aceptación. **Depende de** T038.

## Dependencias y entrega incremental

T001 → T002 → (T003 ∥ T004) → T005 → T006 → T007. Luego US1 → US2 → cierre. Para adelantar US2 se pueden ejecutar T030 ∥ T031 al terminar T007, con datos aislados. T032 requiere el servidor de US1. Si hay pruebas RED de US2 adelantadas, ejecutarlas en un entorno aislado del cierre de US1. Evitar mezclar suites que comparten proceso o reloj.

US1 permite T008 ∥ T009 ∥ T010 ∥ T011 ∥ T012 ∥ T013 ∥ T014 y después de T020 permite T021 ∥ T022 ∥ T023 ∥ T024. Cada tanda escribe archivos distintos. El primer incremento demostrable (MVP interno) termina en T029. Ambas historias P1 son necesarias para entregar. Migrar conjuntamente cliente y API por la ruptura con el ejercicio 2.

Sin motivo, recuperación, correo, autenticación de mentoras, gestión retroactiva ni dependencias adicionales. La posesión del enlace basta. JSON presupone un escritor y no garantiza durabilidad ante cualquier corte. Si surge un defecto en validación, reproducir en RED antes de corregir y repetir los controles afectados.

## Trazabilidad

Las filas reproducen la relación aprobada en Plan. Los IDs de verificación se complementan con la ejecución final T039.

| RF | Escenarios | Criterios | Verificación |
| --- | --- | --- | --- |
| RF-01 | H1.1, H1.2, H1.10, H1.13, H1.14, H1.15 | CE-01, CE-06 | T009 T010 T021 T022 T038 |
| RF-02 | H1.7, H1.9, H1.10, H1.11, H1.12, H1.22 | CE-01, CE-07 | T010 T011 T013 T022 T024 T036 |
| RF-03 | H1.3, H1.5, H1.6, H1.16, H2.3 | CE-03, CE-04 | T008 T011 T023 T032 |
| RF-05 | H1.3, H1.4, H1.17, H1.18, H1.19, H1.22, H1.25, H2.4 | CE-02, CE-07, CE-08 | T011 T012 T023 T032 T037 |
| RF-06 | H1.19, H2.1, H2.2, H2.3, H2.4 | CE-04, CE-07 | T012 T030 T031 T032 T037 |
| RF-07 | H1.8, H1.14, H1.15, H1.23, H1.24 | CE-05, CE-06, CE-11 | T021 T023 T038 |
| RF-08 | H1.20, H1.21 | CE-08 | T008 T010 T011 T023 |
| RF-10 | H1.3, H1.6, H1.8, H1.9, H1.19, H1.23, H1.24, H1.25 | CE-02, CE-03, CE-05, CE-07, CE-11 | T011 T012 T023 T024 T037 T038 |

### Verificación por escenario

La numeración sigue el orden de cada historia en spec.md. Las tareas de prueba se complementan con los cierres de ciclo y T039.

| Escenario | Tareas de verificación |
| --- | --- |
| H1.1 | T009, T021, T037 |
| H1.2 | T010, T022, T023, T037 |
| H1.3 | T008, T011, T023, T037 |
| H1.4 | T011, T023, T037 |
| H1.5 | T008, T010, T023, T038 |
| H1.6 | T011, T023, T032, T037 |
| H1.7 | T010, T011, T013, T037 |
| H1.8 | T021, T023, T038 |
| H1.9 | T011, T023, T037 |
| H1.10 | T009, T010, T011 |
| H1.11 | T010, T013, T031 |
| H1.12 | T010, T011 |
| H1.13 | T021, T037 |
| H1.14 | T021, T038 |
| H1.15 | T021, T038 |
| H1.16 | T008, T011, T023 |
| H1.17 | T010, T023 |
| H1.18 | T011, T012 |
| H1.19 | T012, T032 |
| H1.20 | T008, T010, T011, T023 |
| H1.21 | T008, T010, T011, T023 |
| H1.22 | T011, T013 |
| H1.23 | T023, T037, T038 |
| H1.24 | T023, T037, T038 |
| H1.25 | T011, T023, T032, T037 |
| H2.1 | T031, T032, T037 |
| H2.2 | T030, T031 |
| H2.3 | T011, T032 |
| H2.4 | T011, T032, T037 |
