const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

process.env.AUTH_DB_PATH = path.join(__dirname, 'test-auth.db');

const { app, closeServer, initializeDatabase } = require('../server');

let server;

test('debe registrar y autenticar un usuario correctamente', async () => {
  await initializeDatabase();

  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));

  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const registroResponse = await fetch(`${baseUrl}/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario: 'dbuser', password: 'dbpass' })
  });

  assert.equal(registroResponse.status, 201);

  const loginResponse = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario: 'dbuser', password: 'dbpass' })
  });

  assert.equal(loginResponse.status, 200);

  const loginData = await loginResponse.json();
  assert.equal(loginData.mensaje, 'Autenticación satisfactoria');

  const loginFailResponse = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario: 'dbuser', password: 'wrong' })
  });

  assert.equal(loginFailResponse.status, 401);
});

test.after(async () => {
  if (server) {
    await closeServer();
  }
});
