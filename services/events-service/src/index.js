import { createApp } from './app.js';
import { createGrpcServer, listenGrpc } from './grpc.js';
import { createStore } from './store.js';

const store = createStore();
const port = Number(process.env.PORT ?? 3001);
const grpcPort = Number(process.env.GRPC_PORT ?? 50051);

const grpcServer = createGrpcServer(store);
await listenGrpc(grpcServer, grpcPort);
const server = createApp(store).listen(port, () => console.log(`events-service : REST ${port}, gRPC ${grpcPort}`));

process.on('SIGTERM', () => {
  grpcServer.forceShutdown();
  server.close(() => process.exit(0));
});
