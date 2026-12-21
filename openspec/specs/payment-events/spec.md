# Payment Events Specification

## Purpose
Records inbound payment events so downstream processes can rely on a durable, idempotent event log keyed by `eventId`.

## Requirements

### Requirement: Create payment event
The system SHALL accept a payment event through `POST /events` and persist `eventId`, `type`, `accountId`, `amount`, `currency`, and `occurredAt`.

#### Scenario: Stores a new event
- GIVEN no payment event exists with `eventId` `evt_1001`
- WHEN a client sends `POST /events` with a valid payload for `evt_1001`
- THEN the response status is `201 Created`
- AND the response body includes the stored event, including `eventId` `evt_1001`

#### Scenario: Rejects an invalid payload
- GIVEN a request body that fails validation, such as a missing `eventId` or a non-positive `amount`
- WHEN a client sends `POST /events`
- THEN the response status is `400 Bad Request`
- AND no payment event is stored

#### Scenario: Rejects unknown fields
- GIVEN a request body that includes a field outside the payment event contract
- WHEN a client sends `POST /events`
- THEN the response status is `400 Bad Request`
- AND no payment event is stored

### Requirement: Idempotent event ingestion
The system SHALL treat `eventId` as the idempotency key for `POST /events`. A repeated submission of an already stored `eventId` SHALL return the existing event and SHALL NOT create a second record.

#### Scenario: Returns the existing event
- GIVEN a payment event with `eventId` `evt_1001` is already stored
- WHEN a client sends `POST /events` with the same `eventId`
- THEN the response status is `200 OK`
- AND the response body is the previously stored event

### Requirement: Unique event identifier
The system SHALL enforce uniqueness of `eventId` in persistence so concurrent submissions of the same identifier cannot create duplicate rows.

#### Scenario: Concurrent duplicate submissions
- GIVEN two requests with the same `eventId` arrive at the same time
- WHEN both requests are processed
- THEN only one payment event with that `eventId` is stored
- AND each successful response returns that stored event

### Requirement: Retrieve payment event
The system SHALL return a stored payment event through `GET /events/:eventId`.

#### Scenario: Returns a stored event
- GIVEN a payment event with `eventId` `evt_1001` is stored
- WHEN a client sends `GET /events/evt_1001`
- THEN the response status is `200 OK`
- AND the response body includes the stored event fields

#### Scenario: Missing event
- GIVEN no payment event exists with `eventId` `evt_missing`
- WHEN a client sends `GET /events/evt_missing`
- THEN the response status is `404 Not Found`

### Requirement: Health check
The system SHALL expose `GET /health` so operators can confirm the process is running.

#### Scenario: Service is up
- GIVEN the API process is running
- WHEN a client sends `GET /health`
- THEN the response status is `200 OK`
- AND the response body is `{ "status": "ok" }`
