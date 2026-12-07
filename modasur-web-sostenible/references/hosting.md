# Hosting sostenible — checklist ModaSur

Sin integración con la API de Green Web Foundation (requisito del proyecto).

## Checklist previa a contratar

| # | Criterio | Notas |
| --- | --- | --- |
| 1 | **Energía renovable** | Pide certificados o PPA; distingue electricidad directa vs compensación |
| 2 | **RECs** | Si el proveedor declara % renovable vía certificados (REC), documéntalo en el informe — es habitual en hostings «verdes» comerciales |
| 3 | **GreenGeeks** (ejemplo del informe) | Marketing de **300 % renovable** mediante RECs y proyectos asociados — [GreenGeeks](https://www.greengeeks.com/) — verifica SLA, ubicación del DC y coste para 45 empleados |
| 4 | **Ubicación del datacenter** | Impacto en refrigeración (agua/aire) y latencia para clientes en España |
| 5 | **Escalado** | Evita sobreaprovisionar; CDN y caché reducen ciclos en origen |
| 6 | **Backup y retención** | Política de borrado de datos obsoletos (residuos digitales) |
| 7 | **Contrato y DPA** | RGPD si hay datos de clientes |

## Acción en el repositorio del cliente

Marca en el README o en el ticket de migración qué ítems de la checklist están cumplidos y enlaza evidencia (PDF del proveedor, factura, panel).

**ODS vinculados:** 13 (clima), 12 (consumo responsable de infraestructura).