# Extensión del servicio existente

`OS4.gs` se añadió al proyecto de Apps Script **OS5 — Expedientes y trimestre**. Se conserva la misma hoja y la misma implementación; no se crea una base nueva ni se amplía su audiencia. En el `doPost` existente, dentro del bloqueo, la llamada es:

```js
return json_(p.app==='os4'?os4Api_(p):api_(p));
```

El resto del servicio OS5 y sus reglas permanece intacto. Publicado como versión 2 el 30 de noviembre de 2026. El frontend solo contiene la URL pública; no contiene códigos de clase, claves del profesor ni acceso a los expedientes.

OS4 solo permite registrar una sesión por nombre y enviar avances con su identificador y token de sesión. No ofrece listados ni lecturas por nombre. Los tokens cifrados se guardan en la hoja privada; el navegador conserva su sesión por perfil local para poder reintentar envíos tras recargar. Un alumno con el mismo nombre en una computadora compartida no tiene autenticación personal: es un registro para uso supervisado, no un sistema de identidad ni evaluación oficial.
