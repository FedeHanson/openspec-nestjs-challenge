import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

describe('Clients API (e2e)', () => {
  let app: INestApplication<App>;

  const payload = {
    name: 'Ada Lovelace',
    email: 'ada.e2e@example.com',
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

  it('POST /clients stores a new client and returns 201', async () => {
    const response = await request(app.getHttpServer())
      .post('/clients')
      .send(payload)
      .expect(201);

    expect(response.body).toMatchObject({
      name: payload.name,
      email: payload.email,
      status: 'ACTIVE',
    });
    expect(response.body.id).toBeDefined();
    expect(response.body.createdAt).toBeDefined();
    expect(response.body.updatedAt).toBeDefined();
  });

  it('POST /clients returns 409 when the email already exists', async () => {
    await request(app.getHttpServer()).post('/clients').send(payload).expect(201);

    await request(app.getHttpServer()).post('/clients').send(payload).expect(409);
  });

  it('GET /clients/:id returns the stored client', async () => {
    const created = await request(app.getHttpServer())
      .post('/clients')
      .send(payload)
      .expect(201);

    const response = await request(app.getHttpServer())
      .get(`/clients/${created.body.id}`)
      .expect(200);

    expect(response.body.id).toBe(created.body.id);
    expect(response.body.email).toBe(payload.email);
    expect(response.body.status).toBe('ACTIVE');
  });

  it('GET /clients/:id returns 404 when the client does not exist', async () => {
    await request(app.getHttpServer())
      .get('/clients/11111111-1111-1111-1111-111111111111')
      .expect(404);
  });

  it('POST /clients returns 400 for an invalid payload', async () => {
    await request(app.getHttpServer())
      .post('/clients')
      .send({
        name: '',
        email: 'not-an-email',
      })
      .expect(400);
  });

  it('POST /clients returns 400 when unknown fields are present', async () => {
    await request(app.getHttpServer())
      .post('/clients')
      .send({
        ...payload,
        unexpected: true,
      })
      .expect(400);
  });
});
