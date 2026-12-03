import { handler } from '../handler';

function createEvent(path: string, method: string, body?: any) {
  return {
    rawPath: path,
    requestContext: {
      http: {
        method: method,
      },
    },
    body: body ? JSON.stringify(body) : undefined,
  };
}

test("health check returns 200", async () => {
  const res = await handler(createEvent('/health', 'GET'));
  expect(res.statusCode).toBe(200);
  const body = JSON.parse(res.body);
  expect(body.ok).toBe(true);
});

test("invalid path returns 404", async () => {
  const res = await handler(createEvent('/invalid-path', 'POST', {
    email: "test@example.com",
    password: "TestPassword123",
    name: "Test User"
  }));

  expect(res.statusCode).toBe(404);
});

test("OPTIONS preflight returns 200 with CORS headers", async () => {
  const res = await handler(createEvent('/login', 'OPTIONS'));
  expect(res.statusCode).toBe(200);
  expect(res.headers?.['Access-Control-Allow-Origin']).toBe('*');
});

test("logout missing authorization header returns 401", async () => {
  const res = await handler(createEvent('/logout', 'POST'));
  expect(res.statusCode).toBe(401);
  expect(JSON.parse(res.body).message).toContain('Authorization');
});

test("login missing email returns 400", async () => {
  const res = await handler(createEvent('/login', 'POST', { password: 'TestPassword123' }));
  expect(res.statusCode).toBe(400);
  expect(JSON.parse(res.body).message).toContain('required');
});

test("login missing password returns 400", async () => {
  const res = await handler(createEvent('/login', 'POST', { email: 'test@example.com' }));
  expect(res.statusCode).toBe(400);
  expect(JSON.parse(res.body).message).toContain('required');
});
