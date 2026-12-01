import express from 'express';

const isText = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 100;

function validate({ title, location, date, capacity } = {}) {
  const errors = [];
  if (!isText(title)) errors.push('title');
  if (!isText(location)) errors.push('location');
  const when = new Date(date);
  if (typeof date !== 'string' || Number.isNaN(when.getTime()) || when <= new Date()) errors.push('date');
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 10000) errors.push('capacity');
  if (errors.length) return { error: `Champs invalides : ${errors.join(', ')}` };
  return { event: { title: title.trim(), location: location.trim(), date: when.toISOString(), capacity } };
}

export function createApp(store) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  app.get('/api/events', (req, res) => res.json(store.list()));

  app.get('/api/events/:id', (req, res) => {
    const event = store.get(Number(req.params.id));
    if (!event) return res.status(404).json({ error: 'Événement introuvable' });
    res.json(event);
  });

  app.post('/api/events', (req, res) => {
    const { event, error } = validate(req.body);
    if (error) return res.status(400).json({ error });
    res.status(201).json(store.add(event));
  });

  app.use((error, req, res, next) => {
    res.status(error.status ?? 500).json({ error: error.status ? 'Requête invalide' : 'Erreur interne' });
  });

  return app;
}
