import { fileURLToPath } from 'node:url';
import grpc from '@grpc/grpc-js';
import protoLoader from '@grpc/proto-loader';

const protoPath = fileURLToPath(new URL('../../../proto/events.proto', import.meta.url));
const { campusevents } = grpc.loadPackageDefinition(protoLoader.loadSync(protoPath, { enums: String, defaults: true }));
const deadline = () => new Date(Date.now() + 5000);

export function createEventsClient(address) {
  const client = new campusevents.Events(address, grpc.credentials.createInsecure());

  return {
    getEvent: (id) =>
      new Promise((resolve, reject) =>
        client.getEvent({ id }, { deadline: deadline() }, (error, event) => (error ? reject(error) : resolve(event))),
      ),

    changeSeats: (operations) =>
      new Promise((resolve, reject) => {
        const results = [];
        const call = client.changeSeats({ deadline: deadline() });
        call.on('data', (result) => results.push(result));
        call.on('end', () => resolve(results));
        call.on('error', (error) => reject(Object.assign(error, { results })));
        operations.forEach((operation) => call.write(operation));
        call.end();
      }),

    close: () => client.close(),
  };
}

export const seats = (eventId, count, action) => Array.from({ length: count }, () => ({ eventId, action }));
export const done = (results = []) => results.filter((r) => r.status === 'DONE').length;
