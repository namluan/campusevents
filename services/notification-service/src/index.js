import { createApp } from './app.js';
import { consume } from './consumer.js';
import { createFeed } from './feed.js';

const feed = createFeed();
consume(process.env.RABBITMQ_URL ?? 'amqp://localhost', (message) => {
  const notification = feed.add(message);
  if (notification) console.log(notification.text);
});

const port = Number(process.env.PORT ?? 3003);
const server = createApp(feed).listen(port, () => console.log(`notification-service sur le port ${port}`));

process.on('SIGTERM', () => server.close(() => process.exit(0)));
