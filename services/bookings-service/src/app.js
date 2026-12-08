import express from 'express';
import { done, seats } from './events.js';

const normalizeEmail = (value) => {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200 ? email : null;
};

function validate({ eventId, name, email, seats: count = 1 } = {}) {
  const errors = [];
  if (!Number.isInteger(eventId) || eventId < 1) errors.push('eventId');
  if (typeof name !== 'string' || !name.trim() || name.length > 100) errors.push('name');
  if (!normalizeEmail(email)) errors.push('email');
  if (!Number.isInteger(count) || count < 1 || count > 10) errors.push('seats');
  if (errors.length) return { error: `Champs invalides : ${errors.join(', ')}` };
  return { booking: { eventId, name: name.trim(), email: normalizeEmail(email), seats: count } };
}

export function createApp(store, events, publish) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  const unavailable = (res) => res.status(503).json({ error: 'Le service des événements est indisponible' });
  const giveBack = (eventId, count) => count > 0 && events.changeSeats(seats(eventId, count, 'RELEASE')).catch(() => {});
  const notify = async (type, booking) => {
    const event = await events.getEvent(booking.eventId).catch(() => null);
    publish(type, { ...booking, eventTitle: event?.title ?? null });
  };

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.get('/api/bookings', async (req, res) => {
    const email = normalizeEmail(req.query.email);
    if (!email) return res.status(400).json({ error: 'email invalide' });
    const bookings = store.listByEmail(email);
    res.json(await Promise.all(bookings.map(async (b) => ({ ...b, event: await events.getEvent(b.eventId).catch(() => null) }))));
  });

  app.post('/api/bookings', async (req, res) => {
    const { booking, error } = validate(req.body);
    if (error) return res.status(400).json({ error });
    if (store.exists(booking.eventId, booking.email))
      return res.status(409).json({ error: 'Vous avez déjà réservé cet événement' });

    let results;
    try {
      results = await events.changeSeats(seats(booking.eventId, booking.seats, 'RESERVE'));
    } catch (failure) {
      await giveBack(booking.eventId, done(failure.results));
      return unavailable(res);
    }

    const taken = done(results);
    if (taken < booking.seats) {
      await giveBack(booking.eventId, taken);
      if (results.some((r) => r.status === 'NOT_FOUND')) return res.status(404).json({ error: 'Événement introuvable' });
      const message = booking.seats === 1 ? 'Cet événement est complet' : `Il ne reste pas ${booking.seats} places`;
      return res.status(409).json({ error: message });
    }
    const created = store.add(booking);
    await notify('booking.created', created);
    res.status(201).json(created);
  });

  app.delete('/api/bookings/:id', async (req, res) => {
    const booking = store.remove(Number(req.params.id));
    if (!booking) return res.status(404).json({ error: 'Réservation introuvable' });
    try {
      await events.changeSeats(seats(booking.eventId, booking.seats, 'RELEASE'));
    } catch {
      store.restore(booking);
      return unavailable(res);
    }
    await notify('booking.cancelled', booking);
    res.status(204).end();
  });

  app.use((error, req, res, next) => {
    res.status(error.status ?? 500).json({ error: error.status ? 'Requête invalide' : 'Erreur interne' });
  });

  return app;
}
