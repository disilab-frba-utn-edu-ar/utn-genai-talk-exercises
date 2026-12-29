# Lista de calidad — Cancelar una sesión de mentoría

**Propósito** Revisar la [especificación](../spec.md) antes de planificar.  
**Creación** 2026-12-27 · **Revisión de Plan** Alcance y confirmación integrada aprobados. Cierre formal pendiente.

## Calidad del contenido

- [x] Sin diseño de implementación. El hallazgo de autorización justifica diferir el motivo sin elegir mecanismos técnicos.
- [x] Valor para los colectivos. H1 permite cancelar y H2 permite aprovechar el horario.
- [x] Lenguaje comprensible. H1.18 explica qué verá el colectivo al repetir una cancelación y H1.20–21 ejemplifican los límites con horas concretas.
- [x] Secciones obligatorias completas. Hay historias, escenarios, casos límite, requisitos, entidades, resultados medibles y supuestos.

## Integridad de los requisitos

- [x] Sin aclaraciones funcionales abiertas. La revisión de alcance distingue las siete respuestas históricas de las reglas vigentes.
- [x] Requisitos verificables. RF-05 excluye el motivo y mantiene la idempotencia sujeta a autorización y validez general.
- [x] Criterios medibles. CE-02, CE-03 y CE-07 fijan ausencia de captura, límites horarios y cantidad de transiciones. CE-11 mide envíos, cambios y foco en la confirmación.
- [x] Criterios independientes de la tecnología. CE-01 a CE-08 y CE-11 describen resultados observables sin imponer herramientas.
- [x] Escenarios definidos. H1.4 comprueba la exclusión del motivo. H1.18–19 y 22 cubren reintentos, simultaneidad y controles generales. H1.23–25 cubren apertura, conservación y cambio de estado entre pestañas.
- [x] Casos límite identificados. La tabla cubre copia, vencimiento, reintentos, concurrencia e inicio y fin de la sesión.
- [x] Alcance delimitado. Se excluyen el motivo, correo, recuperación, autenticación completa, roles y panel de mentoras.
- [x] Dependencias identificadas. La autorización de mentoras condiciona una futura incorporación del motivo. La cancelación actual no depende de ese acceso.

## Preparación de la funcionalidad

- [x] Criterios completos. Los ocho requisitos vigentes tienen escenarios y criterios vinculados en la matriz.
- [x] Recorridos principales cubiertos. H1.1–6 cubren entrega, consulta, cancelación y vencimiento. H2.1–4 cubren la disponibilidad posterior.
- [x] Resultados contrastables. La matriz vincula cada requisito con escenarios y criterios, sin certificar su implementación.
- [x] Foco en producto. RF-05 y RF-06 definen efectos únicos y disponibilidad derivada sin prescribir cómo coordinar solicitudes.

## Observaciones de la revisión

16 de 16 controles documentales satisfechos para el alcance aprobado con confirmación integrada. La aprobación humana y las pruebas de implementación son independientes de esta revisión.

H1 y H2 identifican las historias. Los números después del punto identifican escenarios.

| Requisito | Escenarios | Criterios | Qué verificar |
| --- | --- | --- | --- |
| RF-01 | H1.1–2, 10, 13–15 | CE-01, 06 | Entrega, advertencias y copia. La impredecibilidad se aborda en el diseño de credenciales. |
| RF-02 | H1.7, 9–12, 22 | CE-01, 07 | Autorización previa en cada operación, sin filtrar estado, detalles, contactos ni credenciales. |
| RF-03 | H1.3, 5–6, 16 y H2.3 | CE-03, 04 | Hora de procesamiento, igualdad y rechazo sin cambios. |
| RF-05 | H1.3–4, 17–19, 22, 25 y H2.4 | CE-02, 07, 08 | Sin motivo. Una transición efectiva, reintentos sin efectos y reservas posteriores intactas. |
| RF-06 | H1.19 y H2.1–4 | CE-04, 07 | Disponibilidad derivada y protección de reservas posteriores. |
| RF-07 | H1.8, 14–15, 23–24 | CE-05, 06, 11 | Teclado, foco, etiquetas, contraste y lectura a 375 px. |
| RF-08 | H1.20–21 | CE-08 | Instantes exactos de inicio y fin sin estados nuevos. |
| RF-10 | H1.3, 6, 8–9, 19, 23–25 | CE-02, 03, 05, 07, 11 | Aviso y conservación sin envío, foco y teclado, confirmación con decisión actual del servidor. |

**Correspondencia histórica.** RF-04, RF-09, CE-09 y CE-10 se difieren. H1.4 reemplaza la captura por la comprobación de ausencia de motivo. Se retiran los anteriores H1.22–26 y el anterior H1.27 pasa a H1.22. La dependencia de autorización se conserva en la especificación para una iteración futura. Los actuales H1.23–25 corresponden a la confirmación integrada aprobada después de ese ajuste. La cobertura vigente comprende 25 escenarios de H1 y cuatro de H2.
