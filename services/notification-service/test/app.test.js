import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import { createFeed } from '../src/feed.js';

const feed = createFeed(3);
let server;
let url;

before(async () => {
  server = createApp(feed).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://localhost:${server.address().port}/api/notifications`;
});
after(() => server.close());

const booking = (email, seats) => ({ eventId: 1, eventTitle: 'Atelier Docker', name: 'Alice', email, seats });

test('transforme les événements en notifications, les plus récentes d’abord', async () => {
  feed.add({ type: 'booking.created', data: booking('a@example.com', 2), at: '1' });
  feed.add({ type: 'booking.cancelled', data: booking('a@example.com', 1), at: '2' });
  const list = await (await fetch(url)).json();
  assert.deepEqual(
    list.map((n) => n.text),
    ['Alice a annulé 1 place pour « Atelier Docker »', 'Alice a réservé 2 places pour « Atelier Docker »'],
  );
});

test('ignore les types inconnus et filtre par e-mail', async () => {
  assert.equal(feed.add({ type: 'autre', data: {} }), null);
  feed.add({ type: 'booking.created', data: booking('b@example.com', 1), at: '3' });
  assert.equal((await (await fetch(`${url}?email=B@example.com`)).json()).length, 1);
});

test('ne garde que les dernières notifications', async () => {
  for (let i = 0; i < 5; i++) feed.add({ type: 'booking.created', data: booking('c@example.com', 1), at: `${i}` });
  assert.equal((await (await fetch(url)).json()).length, 3);
});
