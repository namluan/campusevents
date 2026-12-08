import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { createGrpcServer, listenGrpc } from '../../events-service/src/grpc.js';
import { createStore as createEventsStore } from '../../events-service/src/store.js';
import { createApp } from '../src/app.js';
import { createEventsClient } from '../src/events.js';
import { createStore } from '../src/store.js';

let eventsStore;
let store;
let events;
let grpcServer;
let client;
let server;
let url;
let published;

const current = (get) => new Proxy({}, { get: (_, name) => get()[name] });

before(async () => {
  grpcServer = createGrpcServer(current(() => eventsStore));
  client = createEventsClient(`localhost:${await listenGrpc(grpcServer, 0)}`);
  server = createApp(current(() => store), current(() => events), (type, data) => published.push({ type, data })).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://localhost:${server.address().port}/api/bookings`;
});
after(() => {
  client.close();
  grpcServer.forceShutdown();
  server.close();
});
beforeEach(() => {
  eventsStore = createEventsStore(false);
  eventsStore.add({ title: 'Test', location: 'Amphi', date: '2099-01-01T10:00:00.000Z', capacity: 2 });
  store = createStore();
  events = client;
  published = [];
});

const book = (email, extra = {}) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ eventId: 1, name: 'Alice', email, ...extra }),
  });
const seatsLeft = () => eventsStore.get(1).seatsLeft;

test('réserve, liste avec l’événement, puis annule', async () => {
  const response = await book('Alice@Example.com', { seats: 2 });
  assert.equal(response.status, 201);
  const { id } = await response.json();
  assert.equal(seatsLeft(), 0);

  const [booking] = await (await fetch(`${url}?email=alice@example.com`)).json();
  assert.equal(booking.event.title, 'Test');

  assert.equal((await fetch(`${url}/${id}`, { method: 'DELETE' })).status, 204);
  assert.equal(seatsLeft(), 2);
  assert.deepEqual(
    published.map((p) => [p.type, p.data.eventTitle, p.data.seats]),
    [
      ['booking.created', 'Test', 2],
      ['booking.cancelled', 'Test', 2],
    ],
  );
});

test('groupe trop grand : refusé et places rendues', async () => {
  assert.equal((await book('g@example.com', { seats: 3 })).status, 409);
  assert.equal(seatsLeft(), 2);
  assert.equal(published.length, 0);
});

test('double réservation refusée sans prendre de place', async () => {
  await book('a@example.com');
  assert.equal((await book('A@example.com')).status, 409);
  assert.equal(seatsLeft(), 1);
});

test('404 et 400', async () => {
  assert.equal((await book('a@example.com', { eventId: 9 })).status, 404);
  assert.equal((await book('pas-un-email')).status, 400);
  assert.equal((await book('a@example.com', { seats: 11 })).status, 400);
});

test('503 si events-service ne répond pas, annulation défaite', async () => {
  const { id } = await (await book('a@example.com')).json();
  events = createEventsClient('localhost:1');
  assert.equal((await book('b@example.com')).status, 503);
  assert.equal((await fetch(`${url}/${id}`, { method: 'DELETE' })).status, 503);
  assert.equal(store.listByEmail('a@example.com').length, 1);
  events.close();
});

test('flux gRPC : une réponse par opération, dans l’ordre', async () => {
  const ops = (count, action) => Array.from({ length: count }, () => ({ eventId: 1, action }));
  const results = await client.changeSeats([...ops(3, 'RESERVE'), ...ops(1, 'RELEASE')]);
  assert.deepEqual(results.map((r) => r.status), ['DONE', 'DONE', 'FULL', 'DONE']);
});
