import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import { createStore } from '../src/store.js';

let server;
let url;

before(async () => {
  server = createApp(createStore(false)).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const post = (body) =>
  fetch(`${url}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

const tomorrow = () => new Date(Date.now() + 86_400_000).toISOString();

test('crée puis retrouve un événement', async () => {
  const response = await post({ title: 'Test', location: 'Amphi', date: tomorrow(), capacity: 2 });
  assert.equal(response.status, 201);
  const event = await response.json();
  assert.equal(event.seatsLeft, 2);
  assert.deepEqual(await (await fetch(`${url}/api/events/${event.id}`)).json(), event);
  assert.deepEqual(await (await fetch(`${url}/api/events`)).json(), [event]);
});

test('refuse les données invalides', async () => {
  for (const body of [{}, { title: 'T', location: 'L', date: '2020-01-01', capacity: 2 }, { title: 'T', location: 'L', date: tomorrow(), capacity: 0 }])
    assert.equal((await post(body)).status, 400);
});

test('404 pour un événement inconnu', async () => {
  assert.equal((await fetch(`${url}/api/events/999`)).status, 404);
  assert.equal((await fetch(`${url}/api/events/abc`)).status, 404);
});

test('/health répond', async () => {
  assert.equal((await fetch(`${url}/health`)).status, 200);
});
