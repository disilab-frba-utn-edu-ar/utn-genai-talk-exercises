# Especificación funcional — Cancelar una sesión de mentoría

**Rama de trabajo** `ejercicios/jesi-gen-ai` · **Fecha** 2026-12-27 · **Estado** Alcance aprobado · Cierre de Plan pendiente

Como colectivo que ya sabe que no podrá asistir, queremos cancelar nuestra reserva para que otro colectivo pueda aprovechar el horario.

## Clarifications

### Session 2026-12-28

**Historial de Clarify.** Las siete respuestas se conservan tal como se aprobaron. La revisión de alcance posterior determina qué partes siguen vigentes.

- Q: ¿Cómo se acredita el derecho a consultar y cancelar sin iniciar sesión? → A: Basta con poseer el enlace privado completo de esa reserva. Se acepta el riesgo de que un tercero que lo obtenga pueda gestionarla. Por eso se debe advertir al colectivo que no lo comparta.

- Q: ¿Dónde se entrega el enlace? → A: Solo en la pantalla de confirmación de una reserva exitosa. Se puede abrir, copiar y guardar. Se confirma la copia exitosa y se permite copiar manualmente si falla. Se advierte que es privado, que no debe compartirse y que no podrá recuperarse si se pierde. Se acepta esta limitación. El envío por correo y la recuperación quedan fuera de alcance.
- Q: ¿Cómo se determina el plazo de cancelación? (Aclaración voluntaria) → A: Para una sesión confirmada futura se permite cancelar con 24 horas o más, incluida la igualdad. Las sesiones se interpretan en `America/Argentina/Buenos_Aires`. Rige la hora del servidor al procesar la solicitud, independientemente del dispositivo y del momento de apertura. Si quedan menos de 24 horas antes del inicio, se explica el rechazo y se mantienen la reserva y el bloqueo del horario.
- Q: ¿Qué ocurre si la sesión ya fue cancelada, comenzó o finalizó? → A: Con el enlace autorizado se conserva la consulta del detalle. Repetir una cancelación es idempotente. Se informa con éxito que ya estaba cancelada, incluso vencido el plazo, sin cambiar el motivo ni afectar otras reservas. Las solicitudes simultáneas producen una sola cancelación efectiva. Si la sesión sigue confirmada y comenzó o finalizó, se informa cuál de esas situaciones corresponde y se rechaza la cancelación sin cambios.

- Q: ¿Quién puede consultar el motivo? → A: Exclusivamente la mentora de la sesión, previa autorización. Antes de escribir, el colectivo debe conocer la destinataria y la recomendación de evitar datos personales o sensibles innecesarios. Si falta autorización adecuada, en Plan se presentarán alternativas para decisión del usuario antes de acordar cómo tratar el motivo.
- Q: ¿Qué restricciones tiene el motivo? (Aclaración voluntaria) → A: Texto libre opcional de hasta 500 caracteres, sin mínimo. Vacío o solo espacios equivale a omitirlo. El servidor valida el motivo de la primera cancelación y el contenido se trata como texto literal. Si excede el límite, se puede corregir sin alterar la reserva.
- Q: ¿Cómo se trata un motivo inválido en la primera cancelación y en los reintentos? (Pregunta formal 5) → A: Se rechaza la primera cancelación ante un valor no textual, incluido el nulo explícito, o un texto de más de 500 caracteres. El error en español no reproduce el valor. Si la sesión ya está cancelada, una solicitud autorizada y correctamente formada tiene éxito e ignora el nuevo motivo, aunque sea inválido. Siguen vigentes los controles generales de seguridad y validez.

### Revisión de alcance durante Plan — Opción A

La inspección de las rutas y servicios existentes encontró que el identificador público de una mentora permite localizarla, pero no acreditar su identidad ni su derecho a leer información privada. El colectivo tampoco puede otorgar ese acceso mediante su propio enlace. Para evitar recopilar datos sin un destinatario autorizado, se difieren la captura, validación, conservación y consulta del motivo hasta una iteración que disponga de autorización adecuada para la mentora.

- Siguen vigentes las preguntas 1 y 2 y la aclaración voluntaria sobre el plazo. De la pregunta 3 se conserva toda la regla de estados y reintentos salvo la conservación del motivo.
- Se difieren la pregunta 4 y la aclaración voluntaria sobre el texto. De la pregunta 5 se difiere el tratamiento del motivo y se mantienen los controles generales y la prioridad de la idempotencia en solicitudes autorizadas y correctamente formadas.
- RF-04, RF-09, CE-09 y CE-10 quedan reservados como referencias históricas. Los requisitos y criterios vigentes conservan sus identificadores.

### Decisión de experiencia de usuario durante Plan — Opción B

Se aprobó una confirmación integrada en el detalle antes de cancelar. Esta decisión posterior a Clarify agrega RF-10 y CE-11. El paso es local y reversible hasta enviar la solicitud. No incorpora un estado de sesión ni reactiva el motivo diferido.

## Escenarios de usuario y pruebas de aceptación

### Historia 1 — Consultar y cancelar la sesión reservada (P1)

**Prioridad.** El enlace permite al colectivo gestionar su propia reserva sin iniciar sesión.

**Prueba independiente.** Completar una reserva, abrir su enlace y comprobar el resultado de intentar cancelarla con distintas anticipaciones.

1. **Dada** una reserva confirmada exitosamente, **cuando** el colectivo ve la pantalla de confirmación, **entonces** puede abrir, copiar y guardar el enlace y lee una advertencia clara de que es privado, no debe compartirlo y no podrá recuperarlo por este medio si lo pierde.
2. **Dado** el colectivo con el enlace privado completo, **cuando** lo abre sin iniciar sesión, **entonces** puede identificar la mentora, el tipo de asesoría, la fecha, el horario y el estado de su sesión. Consultarla conserva la reserva.
3. **Dada** una sesión confirmada que empieza en 25 horas, **cuando** el colectivo autorizado elige «Confirmar cancelación» en el detalle, **entonces** la sesión queda cancelada y el colectivo reconoce el resultado.
4. **Dada** una sesión cancelable, **cuando** el colectivo recorre la cancelación y vuelve a consultar el detalle, **entonces** en ningún paso se solicita, valida, guarda ni muestra un motivo de cancelación.
5. **Dada** una sesión confirmada que comienza en 23 horas y 59 minutos, **cuando** el colectivo autorizado consulta el detalle, **entonces** puede saber, sin intentar cancelar, que ya no puede hacerlo porque faltan menos de 24 horas para el inicio.
6. **Dado** que el colectivo abrió la confirmación dentro del plazo, **cuando** confirma y el servidor procesa la solicitud autorizada a 23 horas y 59 minutos del inicio, **entonces** se explica que el plazo venció y se mantienen la reserva confirmada y el horario bloqueado, aunque el dispositivo indique que aún hay tiempo.
7. **Dada** una persona que solo conoce el identificador de la sesión, tiene un enlace incompleto o presenta el enlace de otra reserva, **cuando** intenta consultar o cancelar la sesión objetivo, **entonces** no conoce su estado ni sus detalles y no modifica la reserva, aunque ya esté cancelada, haya comenzado o haya finalizado.
8. **Dado** un colectivo autorizado, **cuando** recorre el flujo solo con teclado y a 375 px de ancho, **entonces** puede abrir y copiar el enlace por ambas vías, consultar la sesión, conservar la reserva o confirmar la cancelación dentro del plazo con instrucciones comprensibles, foco visible, etiquetas claras, contraste suficiente y sin desplazamiento horizontal.
9. **Dada** una confirmación abierta tras una consulta autorizada, **cuando** se intenta cancelar sin la credencial correspondiente a esa reserva, **entonces** la consulta previa no basta para cancelar y el intento no revela información ni modifica la sesión.
10. **Dadas** dos reservas del mismo colectivo, **cuando** se comparan sus enlaces, **entonces** son distintos y conocer uno no permite deducir el otro.
11. **Dada** una reserva, **cuando** se consultan los listados públicos, **entonces** ninguno muestra su enlace privado ni su credencial de acceso.
12. **Dado** un tercero que obtuvo el enlace privado completo de una sesión confirmada que empieza en 25 horas, **cuando** abre el enlace y solicita la cancelación, **entonces** puede consultar esa sesión y cancelarla bajo las mismas reglas que el colectivo.
13. **Dada** una reserva pendiente o fallida, **cuando** el colectivo consulta el resultado, **entonces** no se muestra ningún enlace privado para ese intento.
14. **Dado** el enlace en la confirmación, **cuando** se copia correctamente con el control de copia, **entonces** el colectivo recibe una confirmación y puede guardar el enlace completo.
15. **Dado** que falla el control de copia, **cuando** el colectivo sigue las instrucciones de la pantalla, **entonces** puede seleccionar y copiar el enlace completo manualmente, sin recibir una confirmación de copia exitosa.
16. **Dada** una sesión confirmada para el 15 de marzo a las 10 en Buenos Aires, **cuando** el servidor procesa la solicitud autorizada el 14 de marzo del mismo año a las 10 de Buenos Aires, exactamente 24 horas antes, **entonces** se acepta la cancelación aunque el dispositivo tenga otra hora.

17. **Dada** una sesión cancelada, **cuando** el colectivo abre su enlace privado, **entonces** puede consultar el detalle y reconocer que ya está cancelada.
18. **Dada** una sesión cancelada, **cuando** se repite la solicitud autorizada y correctamente formada en cualquier momento, incluso después del fin previsto, **entonces** se informa con éxito que ya estaba cancelada sin efectos adicionales.
19. **Dada** una sesión confirmada dentro del plazo, **cuando** llegan dos solicitudes autorizadas simultáneas y correctamente formadas, **entonces** una informa que se concretó la cancelación y la otra informa con éxito que ya estaba cancelada. La disponibilidad resultante equivale a la de una única cancelación.
20. **Dada** una sesión confirmada de 10 a 11 en Buenos Aires, **cuando** el colectivo autorizado consulta el detalle o solicita cancelar desde las 10 en punto y antes de las 11 según el servidor, **entonces** el detalle indica que ya comenzó y la cancelación se rechaza por ese motivo. La reserva sigue confirmada sin cambios de disponibilidad.
21. **Dada** una sesión confirmada de 10 a 11 en Buenos Aires, **cuando** el colectivo autorizado consulta el detalle o solicita cancelar a las 11 en punto o después según el servidor, **entonces** el detalle indica que ya finalizó y la cancelación se rechaza por ese motivo. La reserva sigue confirmada y no se ofrecen horarios pasados.

22. **Dada** una sesión ya cancelada, **cuando** un reintento incumple los controles generales de seguridad o de formato de la solicitud, **entonces** la idempotencia no permite eludir esos controles ni obtener una confirmación de éxito. Sin autorización tampoco se revela el estado de la sesión.
23. **Dada** una sesión cancelable, **cuando** el colectivo activa «Cancelar sesión», **entonces** aparece en el detalle un aviso de que la cancelación es irreversible y otro colectivo podrá reservar el horario. El foco pasa al aviso, ambas opciones son accesibles por teclado y se envían cero solicitudes de cancelación. La reserva y la disponibilidad siguen iguales.
24. **Dada** la confirmación abierta, **cuando** el colectivo elige «Conservar mi reserva», **entonces** vuelve al detalle con el foco en «Cancelar sesión», sin enviar la solicitud ni modificar la reserva o la disponibilidad.
25. **Dada** la confirmación abierta en dos pestañas, **cuando** una cancela y la otra confirma después con autorización válida, **entonces** la segunda informa que la sesión ya estaba cancelada. No se repite la transición ni se afecta una reserva posterior.

### Historia 2 — Volver a ofrecer el horario (P1)

**Prioridad.** La cancelación cumple su objetivo cuando otro colectivo puede aprovechar el tiempo liberado.

**Prueba independiente.** Comparar la disponibilidad de la misma mentora antes y después de cancelar una sesión que bloquea un horario apto.

1. **Dado** un horario cuyo único impedimento es una sesión confirmada, **cuando** esta se cancela y otro colectivo consulta la disponibilidad, **entonces** puede elegir y reservar ese horario sin conocer datos de la reserva anterior.
2. **Dada** una cancelación, **cuando** se consultan opciones que exceden la disponibilidad, se superponen con otra sesión confirmada, están en el pasado o corresponden a una asesoría que la mentora no ofrece, **entonces** ninguna de esas opciones se puede reservar.
3. **Dado** un intento de cancelación rechazado por plazo vencido, **cuando** otro colectivo consulta el mismo horario, **entonces** la reserva confirmada sigue bloqueándolo.
4. **Dado** que otro colectivo reservó el horario liberado, **cuando** se repite la cancelación con el enlace privado de la reserva anterior, **entonces** se informa únicamente que esa reserva ya estaba cancelada. La nueva reserva permanece confirmada, sin revelar sus datos ni volver a liberar el horario.

### Casos límite

| Caso | Regla vigente |
| --- | --- |
| Cambio durante la confirmación | Abrir el aviso no congela el plazo ni el estado. Al confirmar rigen los controles de acceso, tiempo y repetición de RF-02, RF-03, RF-05 y RF-08. |
| Copia fallida o pérdida del enlace | Copia manual disponible en la confirmación. Sin recuperación posterior por este flujo. |
| Límite de 24 horas | Se incluye la igualdad. El momento de procesamiento determina el resultado según RF-03. |
| Reserva ya cancelada | El reintento autorizado y correctamente formado tiene éxito sin límite temporal y preserva las reservas posteriores. |
| Solicitudes simultáneas válidas | Una única transición efectiva de confirmada a cancelada. |
| Sesión confirmada iniciada o finalizada | El detalle distingue ambas situaciones. Se rechaza la cancelación sin alterar la disponibilidad. |

## Requisitos

### Requisitos funcionales

- **RF-01** Solo tras confirmar exitosamente la reserva se debe mostrar en la pantalla de confirmación un enlace privado, único e impredecible para esa sesión. El colectivo debe poder abrirlo sin iniciar sesión ni cancelar automáticamente, copiarlo y guardarlo. Debe recibir confirmación de la copia exitosa o instrucciones para copiarlo manualmente si falla. Se debe advertir que el enlace es privado, que no debe compartirse y que este flujo no permite recuperarlo si se pierde.
- **RF-02** La posesión del enlace privado completo autoriza el acceso exclusivamente a la reserva correspondiente. En cada consulta y solicitud de cancelación se debe comprobar la autorización antes de revelar cualquier información, incluso que la sesión ya está cancelada. Conocer únicamente el identificador de la sesión es insuficiente para ambas acciones. Los intentos no autorizados no deben revelar información de la reserva ni modificar su estado. Ningún listado público debe exponer la credencial de acceso. El flujo debe preservar la privacidad de las demás sesiones y de los contactos de mentoras y colectivos.
- **RF-03** Para una sesión confirmada futura, se permite cancelar con autorización válida y al menos 24 horas de anticipación. Si faltan menos de 24 horas, el detalle debe explicar en español que ya no se puede cancelar y por qué, sin exigir un intento. Al procesar cada solicitud de cancelación se deben volver a comprobar la autorización de RF-02 y el plazo, independientemente de lo que muestre el detalle. El inicio se interpreta en `America/Argentina/Buenos_Aires` y se compara con la hora del servidor en ese momento, sin depender del reloj del dispositivo. Si el plazo venció, se conserva la reserva sin liberar el horario y se explica el rechazo en español a quien tenga autorización.
- **RF-05** La cancelación no debe solicitar, validar, almacenar ni permitir consultar un motivo. La primera cancelación efectiva debe informar el cambio de confirmada a cancelada. El detalle autorizado sigue disponible. Cada solicitud mantiene los controles generales de seguridad, formato y autorización de RF-02. Si la sesión ya está cancelada, todo reintento que cumpla esos controles debe informar con éxito la cancelación previa sin límite temporal. El reintento no genera efectos adicionales sobre esa u otras reservas. Ante solicitudes válidas simultáneas, solo una produce la transición y las demás reciben el resultado de una repetición.
- **RF-06** La disponibilidad se calcula en cada consulta descontando las reservas confirmadas y no se guarda por separado. Al pasar a cancelada, la reserva deja de bloquear el intervalo. Ese es el único efecto de la cancelación sobre la disponibilidad. Siguen rigiendo la disponibilidad de la mentora, la duración y compatibilidad de la asesoría, las demás reservas confirmadas y la exclusión de horarios pasados.
- **RF-07** Todo el recorrido, incluidos el acceso al enlace y ambos modos de copia, debe ser operable por teclado, con instrucciones comprensibles, foco visible, campos etiquetados, contraste suficiente y texto legible desde 375 px sin desplazamiento horizontal.

- **RF-08** Con la referencia horaria de RF-03, una sesión confirmada está en curso desde el instante exacto de inicio hasta antes del fin y se considera finalizada desde el instante exacto de fin. El detalle autorizado sigue disponible e indica la situación correspondiente. Toda solicitud autorizada de cancelación en ambos casos debe rechazarse con esa explicación, sin cambiar el estado ni la disponibilidad. Estas condiciones temporales no agregan estados al dominio.

- **RF-10** Para una sesión cancelable, «Cancelar sesión» abre una confirmación en la misma página sin enviar la solicitud ni cambiar la reserva. El aviso explica que la cancelación es irreversible y que otro colectivo podrá reservar el horario. «Conservar mi reserva» vuelve al detalle sin cambios. Solo «Confirmar cancelación» envía la solicitud. El servidor vuelve a comprobar autorización y estado y, si sigue confirmada, el plazo vigente. El foco pasa al aviso al abrirlo, vuelve al control inicial al conservar y permite conocer el resultado o rechazo al confirmar.

### Entidades clave

- **Sesión de mentoría.** Reserva de un colectivo con una mentora para una asesoría, fecha e intervalo determinados. Puede estar confirmada o cancelada.
- **Enlace de la reserva.** Enlace privado cuya posesión completa acredita el derecho a consultar y solicitar la cancelación de una sola sesión.
- **Horario disponible.** Intervalo que otro colectivo puede reservar según las reglas vigentes.

## Criterios de éxito

### Resultados medibles

- **CE-01** En el 100 % de las reservas confirmadas de prueba, el colectivo recibe un enlace exclusivo e identifica su sesión sin iniciar sesión. En el 100 % de las consultas y solicitudes de cancelación se comprueba la autorización antes de revelar información. Los intentos sin autorización revelan cero datos de la reserva y modifican cero sesiones. Ningún listado público expone credenciales de acceso.
- **CE-02** En todas las cancelaciones efectivas el colectivo identifica el nuevo estado. En el recorrido completo hay cero solicitudes, validaciones, registros o consultas de motivos de cancelación.
- **CE-03** Para sesiones confirmadas, las solicitudes autorizadas se aceptan a 25 y a 24 horas exactas del inicio. A 23 horas y 59 minutos, el colectivo puede identificar la imposibilidad de cancelar y su causa con solo consultar el detalle. Si solicita cancelar desde una confirmación abierta antes del vencimiento, recibe el rechazo explicado y se modifican cero reservas y se liberan cero horarios, incluso con el reloj del dispositivo desajustado.
- **CE-04** El 100 % de los horarios aptos liberados se puede reservar en la primera consulta posterior. Se ofrecen cero horarios incompatibles y se divulgan cero datos de la reserva anterior.
- **CE-05** La apertura, la copia mediante el control y la copia manual del enlace, además de ambas opciones de la confirmación integrada, se completan solo con teclado a 375 px, con foco visible, campos etiquetados y sin desplazamiento horizontal.
- **CE-06** Cero intentos pendientes o fallidos muestran un enlace. En todas las confirmaciones de prueba se advierte que el enlace es privado, no debe compartirse y no se puede recuperar. El 100 % de las copias exitosas mediante el control se confirma. En todos los fallos simulados se puede copiar manualmente el enlace completo sin una falsa confirmación.

- **CE-07** Por cada reserva cancelable con solicitudes válidas repetidas o simultáneas, se produce una sola transición. En igualdad de condiciones, los horarios disponibles coinciden con los de una única cancelación. El 100 % de los reintentos autorizados y correctamente formados informa con éxito la cancelación previa, incluso después del fin previsto. Hay cero éxitos si fallan los controles generales de H1.22 y cero alteraciones de otras reservas.
- **CE-08** En las consultas autorizadas se distingue la sesión cancelada de la confirmada en curso o finalizada. En el instante exacto de inicio se informa que la sesión confirmada comenzó y en el de fin que finalizó. En ambos casos se rechaza el 100 % de los intentos de cancelación, con cero cambios de estado o disponibilidad.
- **CE-11** En el 100 % de las aperturas se anuncian las dos consecuencias y se alcanza cada opción por teclado. Abrir o conservar produce cero solicitudes de cancelación y cero cambios de reserva o disponibilidad. Al conservar se restituye el foco. Una confirmación explícita genera una solicitud por activación aceptada y comunica el resultado vigente, incluido el rechazo por vencimiento o una cancelación previa.

## Supuestos y dependencias

- Se parte de la confirmación de una reserva y de las reglas vigentes de disponibilidad y privacidad. Para comparar horarios se mantienen iguales las demás condiciones.
- El alcance comprende la entrega en pantalla, la consulta, la cancelación y su efecto sobre la disponibilidad. Se excluyen el envío por correo electrónico y la recuperación de enlaces perdidos.
- El motivo queda fuera de esta iteración. Su eventual incorporación requiere verificar previamente la autorización de la mentora. No se incorporan autenticación completa, gestión de roles ni panel de mentoras.
