import { createApp } from './app.js';
import { createEventsClient } from './events.js';
import { createPublisher } from './publisher.js';
import { createStore } from './store.js';

const port = Number(process.env.PORT ?? 3002);
const events = createEventsClient(process.env.EVENTS_GRPC_URL ?? 'localhost:50051');
const publish = createPublisher(process.env.RABBITMQ_URL ?? 'amqp://localhost');
const server = createApp(createStore(), events, publish).listen(port, () => console.log(`bookings-service sur le port ${port}`));

process.on('SIGTERM', () => {
  events.close();
  server.close(() => process.exit(0));
});
