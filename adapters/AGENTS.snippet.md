## ModaSur — web sostenible

Usa el skill `modasur-web-sostenible` y ejecuta `run-checks.mjs` / `generate-report.mjs` en cada cambio relevante de front-end.

`generate-report.mjs` escribe `informe.md` (ejecutivo + ODS) e `informe_implementacion.md` (prompt para el siguiente agente). Si recibes un `informe_implementacion.md` o el desplegable «Prompt listo para el siguiente agente» de un PR, aplícalo tarea por tarea (bloqueantes primero), verifica con los comandos del propio archivo y regenera los informes hasta que no queden correcciones pendientes.
