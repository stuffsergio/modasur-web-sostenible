# Chatbot acotado + derivación humana

## Reglas de producto

1. Máximo **3 mensajes** del asistente automatizado por sesión.
2. Intents permitidos: seguimiento pedido (con nº pedido), tallas, horario, estado devolución.
3. Tras el 3.er mensaje sin resolución → **handoff** obligatorio.

## Payload de derivación (ejemplo JSON)

```json
{
  "customerId": "uuid-o-email-hash",
  "orderId": "MS-2025-12345",
  "channel": "web-chat",
  "transcript": [
    { "role": "user", "text": "…" },
    { "role": "assistant", "text": "…" }
  ],
  "locale": "es-ES",
  "handoffReason": "max_messages|low_confidence|explicit_request"
}
```

## Mensaje al usuario (es-ES)

> No he podido resolver tu consulta con seguridad. Te paso con una persona del equipo; conservamos esta conversación para no repetir datos.

## Implementación

- No invoques un LLM en cada pulsación de tecla; usa FAQ + respuestas en caché cuando sea posible.
- Registra tokens/llamadas para revisar impacto energético mensual.