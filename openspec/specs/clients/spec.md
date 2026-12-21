# Clients Specification

## Purpose
Registers clients and exposes their stored record so downstream processes can create a client and retrieve it by identifier.

## Requirements

### Requirement: Create client
The system SHALL accept a client through `POST /clients` and persist `name` and `email`. A newly created client SHALL have status `ACTIVE`.

#### Scenario: Stores a new client
- GIVEN no client exists with email `ada@example.com`
- WHEN a client sends `POST /clients` with a valid `name` and `email` `ada@example.com`
- THEN the response status is `201 Created`
- AND the response body includes the stored client, including `email` `ada@example.com` and `status` `ACTIVE`

#### Scenario: Rejects an invalid payload
- GIVEN a request body that fails validation, such as a missing `name` or an invalid `email`
- WHEN a client sends `POST /clients`
- THEN the response status is `400 Bad Request`
- AND no client is stored

#### Scenario: Rejects unknown fields
- GIVEN a request body that includes a field outside the client contract
- WHEN a client sends `POST /clients`
- THEN the response status is `400 Bad Request`
- AND no client is stored

### Requirement: Unique client email
The system SHALL enforce uniqueness of `email`. A submission whose `email` is already stored SHALL be rejected and SHALL NOT create a second record.

#### Scenario: Rejects a duplicate email
- GIVEN a client with email `ada@example.com` is already stored
- WHEN a client sends `POST /clients` with the same `email`
- THEN the response status is `409 Conflict`
- AND no additional client with that `email` is stored

#### Scenario: Concurrent duplicate submissions
- GIVEN two requests with the same `email` arrive at the same time
- WHEN both requests are processed
- THEN only one client with that `email` is stored
- AND the unsuccessful request receives `409 Conflict`

### Requirement: Retrieve client
The system SHALL return a stored client through `GET /clients/:id`.

#### Scenario: Returns a stored client
- GIVEN a client with identifier `11111111-1111-1111-1111-111111111111` is stored
- WHEN a client sends `GET /clients/11111111-1111-1111-1111-111111111111`
- THEN the response status is `200 OK`
- AND the response body includes the stored client fields

#### Scenario: Missing client
- GIVEN no client exists with identifier `00000000-0000-0000-0000-000000000000`
- WHEN a client sends `GET /clients/00000000-0000-0000-0000-000000000000`
- THEN the response status is `404 Not Found`

### Requirement: Health check
The system SHALL expose `GET /health` so operators can confirm the process is running.

#### Scenario: Service is up
- GIVEN the API process is running
- WHEN a client sends `GET /health`
- THEN the response status is `200 OK`
- AND the response body is `{ "status": "ok" }`
