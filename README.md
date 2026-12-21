# Payment Events API

API de backend para registrar eventos de pago. Este repositorio es el punto de partida de una evaluación técnica centrada en desarrollo guiado por especificaciones con OpenSpec.

El dominio es genérico de pagos y la API corre por completo en local.

## Qué hay hoy

La aplicación ya expone un baseline funcional:

| Método | Ruta | Comportamiento |
| --- | --- | --- |
| `POST` | `/events` | Valida y guarda un evento de pago. Responde `201 Created` si el `eventId` es nuevo. Si ese `eventId` ya existía, responde `200 OK` con el evento almacenado. |
| `GET` | `/events/:eventId` | Devuelve el evento o `404 Not Found`. |
| `GET` | `/health` | Devuelve `{ "status": "ok" }`. |

Cuerpo esperado de `POST /events`:

```json
{
  "eventId": "evt_1001",
  "type": "payment.authorized",
  "accountId": "acc_2002",
  "amount": 150.5,
  "currency": "USD",
  "occurredAt": "2026-03-21T15:04:05.000Z"
}
```

Tipos aceptados: `payment.authorized`, `payment.captured`, `payment.refunded`, `payment.failed`.

La especificación de este baseline está en [`openspec/specs/payment-events/spec.md`](openspec/specs/payment-events/spec.md). Úsala como referencia del formato de specs de este repo.

## Stack

- NestJS y TypeScript
- TypeORM
- SQLite por defecto (`better-sqlite3`)
- MySQL 8 opcional con Docker
- Jest (unitarias y e2e con Supertest)
- OpenSpec

## Estructura

```text
src/
  main.ts                 Arranque de la API y ValidationPipe global
  app.module.ts           Módulo raíz
  app.setup.ts            Configuración compartida de la app
  config/                 Selección de SQLite o MySQL
  events/                 Baseline de eventos de pago
  health/                 Health check
test/                     Pruebas e2e
openspec/
  specs/                  Fuente de verdad del comportamiento actual
  changes/                Cambios propuestos, uno por carpeta
  changes/archive/        Cambios ya archivados
  config.yaml             Contexto del proyecto para OpenSpec
```

## Puesta en marcha

Requisitos: Node.js 20 o superior y npm.

```bash
npm install
npm run start:dev
```

La API queda en `http://localhost:3000`. Sin `.env`, usa SQLite y crea el archivo `data/payments.sqlite`.

Comandos útiles:

```bash
npm run build
npm test
npm run test:e2e
```

### MySQL opcional

SQLite alcanza para desarrollar y correr tests. Si quieres MySQL 8:

```bash
docker compose up -d
cp .env.example .env
```

En `.env`, deja `DB_TYPE=mysql` y completa host, puerto, usuario, contraseña y base con los valores de `.env.example`. Después vuelve a ejecutar `npm run start:dev`.

## Challenge — Parte 1

Implementa acciones sobre tarjetas de forma **asíncrona** e **idempotente**.

### Qué se pide

1. `POST /card-actions`
   - Acepta una solicitud de acción sobre una tarjeta.
   - Responde `202 Accepted`.
   - El cuerpo de la respuesta incluye un `requestId` que identifica la solicitud.
2. `GET /card-actions/:requestId`
   - Permite consultar el estado de esa solicitud.

El contrato exacto de entrada, los estados posibles y el detalle de la respuesta forman parte de tu propuesta. Defínelos en la spec antes de implementar.

Campos de partida razonables para la solicitud: identificador de la tarjeta, tipo de acción (por ejemplo bloquear, desbloquear o actualizar un límite) y los datos que esa acción necesite. Puedes ajustarlos si lo justificas en los artefactos de OpenSpec.

### Cómo trabajarlo

Este ejercicio se resuelve con OpenSpec. Primero acuerda el comportamiento, después implementa.

Durante la Parte 1 vas a tener que cerrar, en la spec, casos que el enunciado deja abiertos a propósito. Entre ellos:

- Qué ocurre si llega de nuevo el mismo `requestId` con un payload distinto.
- Cómo se refleja un fallo o un timeout del procesamiento interno cuando el cliente consulta el estado.
- Qué validaciones de entrada aplican y qué respuestas corresponden.

Documenta esas decisiones como requisitos y escenarios verificables. No dejes el comportamiento implícito solo en el código.

### Parte 2

Cuando la Parte 1 esté lista, o durante el ejercicio, vas a recibir un pedido de cambio de seguimiento (Parte 2). Hasta entonces, concéntrate en dejar la Parte 1 especificada, implementada y verificable.

## Cómo usar OpenSpec en este repo

OpenSpec separa el comportamiento actual (`openspec/specs/`) de los cambios propuestos (`openspec/changes/`).

Flujo esperado:

1. **explore** (opcional): aclara el problema y el alcance antes de proponer.
2. **propose**: crea una carpeta en `openspec/changes/<nombre>/` con `proposal.md`, specs delta, `design.md` y `tasks.md`.
3. **Revisa y ajusta** esos artefactos. Los requisitos deben ser observables y los escenarios deben poder probarse.
4. **apply**: implementa el cambio y los tests según `tasks.md`.
5. **verify**: confirma que el comportamiento coincide con la spec y que Jest pasa.
6. **archive**: fusiona los deltas en `openspec/specs/` y mueve el cambio a `openspec/changes/archive/`.

Las specs delta usan `## ADDED Requirements`, `## MODIFIED Requirements` y `## REMOVED Requirements`. El baseline de eventos de pago muestra el estilo: propósito, requisitos con SHALL/MUST y escenarios `WHEN` / `THEN`.

CLI útil:

```bash
npx @fission-ai/openspec list
npx @fission-ai/openspec list --specs
npx @fission-ai/openspec validate
```

El CLI de OpenSpec requiere Node.js 22.20 o superior. La API y los tests corren con Node.js 20 o superior.

## Entregables

- Artefactos de OpenSpec para la Parte 1, revisados antes de implementar.
- Código NestJS alineado con esa spec.
- Tests en Jest que cubran el comportamiento nuevo, unitarios y/o e2e según corresponda.
- Historial de commits separado:
  1. artefactos de spec
  2. implementación y tests
  3. archive, cuando el cambio quede cerrado
- El repositorio queda libre de secretos: `.env` y los archivos locales de base de datos permanecen fuera de git.

Cuando termines la Parte 1, el repositorio debe poder clonarse y verificarse con `npm install`, `npm test` y `npm run test:e2e`.
