import { fileURLToPath } from 'node:url';
import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';

const protoPath = fileURLToPath(new URL('../../../proto/events.proto', import.meta.url));
const { campusevents } = grpc.loadPackageDefinition(protoLoader.loadSync(protoPath, { enums: String, defaults: true }));

export function createGrpcServer(store) {
  const result = (eventId, status, event) => ({ eventId, status, seatsLeft: event?.seatsLeft ?? 0 });

  function apply({ eventId, action }) {
    if (action === 'RESERVE') {
      const event = store.reserve(eventId);
      if (event) return result(eventId, 'DONE', event);
      const existing = store.get(eventId);
      return result(eventId, existing ? 'FULL' : 'NOT_FOUND', existing);
    }
    if (action === 'RELEASE') {
      const event = store.release(eventId);
      return result(eventId, event ? 'DONE' : 'NOT_FOUND', event);
    }
    throw Object.assign(new Error(`Action inconnue : ${action}`), { code: grpc.status.INVALID_ARGUMENT });
  }

  const server = new grpc.Server();
  server.addService(campusevents.Events.service, {
    getEvent({ request }, callback) {
      const event = store.get(request.id);
      if (event) callback(null, event);
      else callback({ code: grpc.status.NOT_FOUND, details: 'Événement introuvable' });
    },
    changeSeats(call) {
      call.on('data', (operation) => {
        try {
          call.write(apply(operation));
        } catch (error) {
          call.emit('error', { code: error.code ?? grpc.status.INTERNAL, details: error.message });
        }
      });
      call.on('end', () => call.end());
    },
  });
  return server;
}

export const listenGrpc = (server, port) =>
  new Promise((resolve, reject) =>
    server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), (error, bound) =>
      error ? reject(error) : resolve(bound),
    ),
  );
