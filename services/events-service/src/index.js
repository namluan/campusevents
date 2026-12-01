import { createApp } from './app.js';
import { createStore } from './store.js';

const port = Number(process.env.PORT ?? 3001);
const server = createApp(createStore()).listen(port, () => console.log(`events-service sur le port ${port}`));

process.on('SIGTERM', () => server.close(() => process.exit(0)));
