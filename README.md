# OS4

Escritorio educativo para cuarto de primaria: archivos, navegador y presentaciones.

Las actividades y los archivos se simulan en el navegador.

## Juegos de archivos

Dos accesos directos en el escritorio, con diez niveles y treinta encargos por juego:
- `actividades/central-archivos/`: organización de archivos escolares.
- `actividades/estacion-espacial/`: registros de una expedición espacial.

Ventana de Guardar como, navegación por carpetas, cambio de nombre, conservación de versiones, movimiento y creación de carpetas. Los archivos son simulados y el progreso se guarda por juego en este navegador. Sonido opcional, apagado por defecto. Reiniciar un nivel conserva los otros completados.

La ventana de guardado simula Windows: accesos rápidos a Escritorio, Descargas, Documentos, Imágenes, Música y Videos; árbol desplegable de subcarpetas y ruta de Alumno. Cada encargo empieza en Descargas. Permite cancelar sin avanzar y cambiar de destino por la barra lateral.

## Reto hacker opcional

Botón directo en ambos juegos, disponible sin completar los niveles anteriores. Seis encargos adicionales con rutas de cuatro carpetas, nombres finales específicos, carpetas por crear, versiones que deben conservarse y archivos que se mueven desde destinos incorrectos. Cada juego tiene 36 encargos en total.

## Registro automático de cuarto

En la primera visita, o si se borraron los datos del sitio, aparece «Bienvenido a OS4» y solo se solicita nombre y apellido. Se mantiene el escritorio, las veinte misiones del proyecto y los dos juegos de archivos. Las partidas locales se separan por nombre; el avance anterior sin identificación no se asigna a ningún alumno. El navegador recuerda el perfil local al cerrar y volver a abrir OS4. «Cambiar alumno» abre nuevamente el ingreso. Cada perfil conserva sus avances y envíos pendientes.

Cada avance se conserva localmente y se envía de manera automática al servicio de expedientes ya existente. La conexión muestra confirmación únicamente tras respuesta del servidor. Si falla, el último estado por actividad queda pendiente y se reintenta; los envíos repetidos y los antiguos no duplican encargos ni reemplazan estados más recientes. La misma computadora recupera la partida al escribir el mismo nombre. Los registros de distintas computadoras se reúnen por nombre en el resumen del profesor; no se permite consultar expedientes ajenos ni recuperar datos de la nube solo por conocer un nombre. Pedir nombres completos para distinguir homónimos.

En la hoja privada existente se añadieron `OS4_Resumen`, `OS4_Envios`, `OS4_Avance` y `OS4_Accesos`. Las últimas dos pestañas permanecen ocultas; la privacidad depende de que el archivo siga privado, no de ocultar pestañas. El registro muestra encargos completados y fecha del último avance; no calcula notas oficiales. Las pestañas y el ingreso de OS5 se conservan.

Pruebas: `node tests/registro-backend.cjs`; alta sintética y reenvío idempotente contra la nube; ingreso en navegador, avance de una misión, recuperación al recargar, separación de alumnos, un guardado incorrecto seguido de uno correcto en Central y continuación en el encargo 2. Se verificó la recepción en la pestaña privada `OS4_Resumen`.
