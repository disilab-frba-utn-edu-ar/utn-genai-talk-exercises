# Guía de verificación — Cancelar una sesión

[Plan](plan.md) · [Contrato](contracts/api.md) · [Modelo](data-model.md)

Guía para la futura implementación. El checkout de Plan todavía no implementa este contrato. La prueba manual no sustituye el ciclo rojo, verde y refactorización.

## Entorno aislado

Usar Node.js compatible con el repositorio (22.12 o superior compatible), npm y las dependencias del lockfile. Desde la raíz, usar npm ci si faltan. Crear un directorio temporal nuevo fuera del árbol servido. Preparar allí únicamente habilidades.json, tipos-asesoria.json, mentoras.json y colectivos.json con catálogos ficticios coherentes y sesiones.json inicializado con un arreglo vacío. No copiar reservas ni datos de contacto reales. Usar dos colectivos ficticios y una mentora ficticia con un horario apto a más de 24 horas. Usar correos de ejemplo bajo example.org.

En una consola PowerShell dedicada, reemplazar la ruta por la carpeta temporal preparada. Verificar los cinco archivos antes de arrancar. No usar data/ ni un directorio compartido con otra instancia.

```powershell
$env:DATA_DIR = (Resolve-Path -LiteralPath 'C:\ruta\temporal\mentorias-ficticias').Path
$env:TZ = 'America/Argentina/Buenos_Aires'
npm run dev
```

El predev inicializa sesiones si faltan. La API escucha en 127.0.0.1:3001 y la web en http://localhost:5173. Solo loopback local puede usar HTTP. No ejecutar seed en paralelo. Los tests de API usan su propio directorio temporal por prueba.

## Controles automáticos posteriores

En otra consola, con la misma zona y datos ficticios aislados, ejecutar desde la raíz:

```powershell
npm test
npm run lint
npm run typecheck
```

Exigir salida cero y revisar advertencias. Los tests deterministas deben cubrir 25 h, 24 h exactas, ±1 ms, 23 h 59 min, inicio y fin exactos, solicitud después de vencimiento, reintentos, dos altas y dos cancelaciones simultáneas, fallos de escritura y reservas sin hash. Comparar respuestas de error para la misma solicitud inválida ante IDs existentes y desconocidos. Verificar 400 por campos extra incluso motivo en reintentos, 404 uniforme de gestión y 409 solo tras autorización. Confirmar ausencia de datos privados en errores y registros mediante aserciones que devuelvan solo resultados booleanos.

## Validación futura con Playwright MCP

1. Usar un perfil aislado, datos íntegramente ficticios y enlaces generados en esa ejecución. Mantener secretos dentro del navegador. Evitar trazas, HAR, capturas de confirmación, volcado de DOM, consola, portapapeles o red que expongan información. No copiar enlaces a mensajes, tickets ni archivos. Compartir solo resultados sanitizados. Si una herramienta captura secretos automáticamente, evitar esa captura y comprobar mediante aserciones internas.
2. Abrir la web, reservar y comprobar confirmación, advertencias, copia exitosa y copia manual con permiso denegado. Una reserva rechazada no muestra enlace. Comprobar que una recarga explica cómo reabrir el enlace guardado.
3. Abrir el enlace dentro del navegador. Comprobar que el fragmento desaparece, que ninguna petición lleva la credencial en la URL y que el detalle requiere autorización. El ID aislado, una credencial ajena y un registro histórico nunca revelan datos. Revisar cabeceras según contrato sin exportar valores privados.
4. Activar «Cancelar sesión». Verificar el aviso de irreversibilidad y posible reserva por otro colectivo, el foco en el aviso y cero PATCH. Elegir «Conservar mi reserva». Comprobar foco en el botón inicial, cero PATCH, reserva confirmada y horario aún bloqueado. Abrir la confirmación en dos pestañas. Confirmar en la primera y comprobar un solo PATCH y éxito efectivo. Reservar ese horario desde otro colectivo ficticio. Confirmar en la segunda pestaña y verificar éxito informativo sin cambiar la nueva reserva. Comprobar ausencia de motivo. Observar solo recuentos y resultados sanitizados.
5. En Playwright MCP usar una reserva futura a menos de 24 horas y verificar la explicación al consultar. Para el cruce del límite seguir los controles siguientes sin cambiar el reloj del equipo ni exponer rutas, parámetros o controles públicos para alterar la hora del servidor.
6. Recorrer el flujo solo por teclado a 375 px y en escritorio. Revisar orden de foco, etiquetas, avisos de copia, errores, progreso y resultado final, contraste y ausencia de desplazamiento horizontal. Comprobar que Tab y Mayús+Tab recorren ambas opciones y que se puede activar cada una desde teclado sin envíos accidentales.

## Controles temporales y pérdida de respuesta

- Dominio y API (T004, T008, T011 y T032). Inyectar en el proceso de prueba el reloj de Buenos Aires antes de atender solicitudes. Consultar a 24 horas exactas y procesar el PATCH a 23 h 59 min. Exigir 409 explicado, reserva confirmada y horario bloqueado. Repetir sin autorización y exigir 404 sin datos. Verificar por separado igualdad y ±1 ms con reservas independientes.
- Frontend (T023 y T028). Simular el detalle cancelable seguido de 409 al confirmar, comprobar actualización y foco en el aviso. Simular también la pérdida de respuesta tras el guardado. No anunciar éxito sin respuesta. Comprobar reconsulta o reintento autorizado con resultado ya_cancelada, sin otra escritura en la prueba de API.
- E2E (T037 y T038). Usar el servidor aislado y datos ficticios. Repetir el cruce real únicamente si el entorno permite controlar el reloj inyectado dentro del proceso de prueba. Si no es posible, registrar el cruce E2E como no ejecutado junto con los resultados de API y frontend. Cambiar el reloj del navegador no controla el servidor. Distinguir siempre respuestas simuladas de resultados completos E2E.

Documentar por escenario el resultado esperado y observado, sin datos de sesión. No limpiar logs de observabilidad. Una línea base verde antes de implementar no demuestra estos resultados.
