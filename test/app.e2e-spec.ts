import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

describe('Payment events API (e2e)', () => {
  let app: INestApplication<App>;

  const payload = {
    eventId: 'evt_e2e_1',
    type: 'payment.captured',
    accountId: 'acc_e2e_1',
    amount: 42.25,
    currency: 'USD',
    occurredAt: '2026-03-21T18:00:00.000Z',
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health returns ok', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'ok' });
  });

  it('POST /events stores a new event and returns 201', async () => {
    const response = await request(app.getHttpServer())
      .post('/events')
      .send(payload)
      .expect(201);

    expect(response.body).toMatchObject({
      eventId: payload.eventId,
      type: payload.type,
      accountId: payload.accountId,
      amount: payload.amount,
      currency: payload.currency,
    });
    expect(response.body.id).toBeDefined();
    expect(new Date(response.body.occurredAt).toISOString()).toBe(
      payload.occurredAt,
    );
  });

  it('POST /events returns 200 and the existing event for a duplicate eventId', async () => {
    const created = await request(app.getHttpServer())
      .post('/events')
      .send(payload)
      .expect(201);

    const duplicate = await request(app.getHttpServer())
      .post('/events')
      .send(payload)
      .expect(200);

    expect(duplicate.body.id).toBe(created.body.id);
    expect(duplicate.body.eventId).toBe(payload.eventId);
  });

  it('GET /events/:eventId returns the stored event', async () => {
    await request(app.getHttpServer()).post('/events').send(payload).expect(201);

    const response = await request(app.getHttpServer())
      .get(`/events/${payload.eventId}`)
      .expect(200);

    expect(response.body.eventId).toBe(payload.eventId);
    expect(response.body.accountId).toBe(payload.accountId);
  });

  it('GET /events/:eventId returns 404 when the event does not exist', async () => {
    await request(app.getHttpServer()).get('/events/missing-event').expect(404);
  });

  it('POST /events returns 400 for an invalid payload', async () => {
    await request(app.getHttpServer())
      .post('/events')
      .send({
        ...payload,
        amount: -10,
        currency: 'US',
      })
      .expect(400);
  });

  it('POST /events returns 400 when unknown fields are present', async () => {
    await request(app.getHttpServer())
      .post('/events')
      .send({
        ...payload,
        unexpected: true,
      })
      .expect(400);
  });
});
