# Instrucciones GitHub Copilot — ModaSur

Carga el Agent Skill del repositorio: `.github/skills/modasur-web-sostenible/SKILL.md`.

Al trabajar en HTML, CSS, medios o cookies de esta tienda:

- Comprimir imágenes y preferir WebP/AVIF; lazy loading y srcset.
- WCAG 2.2 AA (4,5:1 / 3:1); banner cookies con Rechazar tan visible como Aceptar (guía AEPD).
- Ejecutar `node modasur-web-sostenible/scripts/run-checks.mjs` antes de dar por terminado un PR.
- Informes: `generate-report.mjs --output <dir>/informe.md` genera también `<dir>/informe_implementacion.md`, un prompt para el siguiente agente. Si el PR trae el comentario «Prompt listo para el siguiente agente (informe_implementacion.md)» o el archivo, **aplícalo tarea por tarea** (bloqueantes primero), verifica con sus comandos y regenera hasta «Sin correcciones pendientes».
- IA: FAQ estática; chatbot limitado a 3 mensajes y handoff humano.

Documentación completa: `modasur-web-sostenible/references/`.