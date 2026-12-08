import amqp from 'amqplib';

export const EXCHANGE = 'bookings';

export function createPublisher(url) {
  let channel = null;

  async function connect() {
    try {
      const connection = await amqp.connect(url);
      connection.on('error', () => {});
      connection.on('close', () => {
        channel = null;
        setTimeout(connect, 3000);
      });
      channel = await connection.createChannel();
      await channel.assertExchange(EXCHANGE, 'topic', { durable: true });
      console.log('Connecté à RabbitMQ');
    } catch (error) {
      console.error(`RabbitMQ indisponible : ${error.message}`);
      setTimeout(connect, 3000);
    }
  }
  connect();

  return (type, data) => {
    if (!channel) return false;
    const message = JSON.stringify({ type, data, at: new Date().toISOString() });
    return channel.publish(EXCHANGE, type, Buffer.from(message), { persistent: true, contentType: 'application/json' });
  };
}
