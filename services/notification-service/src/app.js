import express from 'express';

export function createApp(feed) {
  const app = express();
  app.disable('x-powered-by');
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.get('/api/notifications', (req, res) => {
    const email = typeof req.query.email === 'string' ? req.query.email.trim().toLowerCase() : '';
    res.json(feed.list(email));
  });
  return app;
}
