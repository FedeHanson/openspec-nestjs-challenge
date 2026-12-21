# Clients API

API de backend para registrar y consultar clientes. Este repositorio es el punto de partida de una evaluación técnica centrada en desarrollo guiado por especificaciones con OpenSpec.

El dominio es genérico de clientes y la API corre por completo en local.

## Qué hay hoy

La aplicación ya expone un baseline funcional:

| Método | Ruta | Comportamiento |
| --- | --- | --- |
| `POST` | `/clients` | Valida `name` y `email`, crea un cliente con estado `ACTIVE` y responde `201 Created`. Si el `email` ya existe, responde `409 Conflict`. |
| `GET` | `/clients/:id` | Devuelve el cliente o `404 Not Found`. |
| `GET` | `/health` | Devuelve `{ "status": "ok" }`. |

Cuerpo esperado de `POST /clients`:

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com"
}
```

La especificación de este baseline está en [`openspec/specs/clients/spec.md`](openspec/specs/clients/spec.md).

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
  clients/                Baseline de clientes
  health/                 Health check
test/                     Pruebas e2e
openspec/                 Especificaciones del proyecto
```

## Puesta en marcha

Requisitos: Node.js 20 o superior y npm.

```bash
npm install
npm run start:dev
```

La API queda en `http://localhost:3000`. Sin `.env`, usa SQLite y crea el archivo `data/clients.sqlite`.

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

## Challenge

El sistema necesita gestionar **solicitudes de cambio de estado sobre un cliente**. Por ejemplo, suspender o reactivar un cliente, registrando cada solicitud con motivo, fecha y estado resultante, y permitiendo consultar el estado actual del cliente y sus solicitudes.

Los sistemas consumidores pueden reintentar o enviar la misma solicitud más de una vez. El sistema debe ser **idempotente**: no debe procesar ni duplicar una solicitud ya recibida.

Se espera validación de entrada adecuada, manejo de errores y casos límite (por ejemplo, cliente inexistente, transiciones de estado inválidas, solicitud repetida con datos en conflicto) y tests automatizados.

El diseño de la API, el modelo de datos y la implementación técnica quedan a criterio de quien resuelve el ejercicio.

Este proyecto sigue Spec-Driven Development con OpenSpec. La carpeta `openspec/` contiene las especificaciones del proyecto.

## Entregables

- Especificaciones del comportamiento nuevo.
- Código NestJS alineado con esas especificaciones.
- Tests automatizados que cubran el comportamiento nuevo, incluidos validación, errores y casos límite.
- El repositorio queda libre de secretos: `.env` y los archivos locales de base de datos permanecen fuera de git.

Al terminar, el repositorio debe poder clonarse y verificarse con `npm install`, `npm test` y `npm run test:e2e`.
