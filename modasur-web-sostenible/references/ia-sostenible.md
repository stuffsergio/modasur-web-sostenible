# Uso sostenible de IA en la web ModaSur

## Decisión del informe

- **FAQ estática** para dudas repetidas (horario, envíos, devoluciones).
- **Chatbot limitado a 3 mensajes**; si no resuelve, **derivación a agente humano** con historial + datos del cliente.

## Principio del skill

1. Ejecuta `run-checks.mjs` y compresión de medios **antes** de llamar al LLM.
2. Usa el LLM para: redactar respuestas FAQ, tono del chatbot, textos legales del banner.
3. No uses el LLM para «adivinar» peso de página, contraste o puntuación Lighthouse.

## Plantillas

- [assets/faq-template.md](../assets/faq-template.md)
- [assets/chatbot-handoff-template.md](../assets/chatbot-handoff-template.md)

**ODS:** 13 (menor consumo energético vs chatbot ilimitado), 12 (información clara).