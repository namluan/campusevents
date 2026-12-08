import amqp from 'amqplib';

export function consume(url, onMessage) {
  async function connect() {
    try {
      const connection = await amqp.connect(url);
      connection.on('error', () => {});
      connection.on('close', () => setTimeout(connect, 3000));
      const channel = await connection.createChannel();
      await channel.assertExchange('bookings', 'topic', { durable: true });
      const { queue } = await channel.assertQueue('notifications', { durable: true });
      await channel.bindQueue(queue, 'bookings', 'booking.*');
      await channel.consume(queue, (message) => {
        try {
          onMessage(JSON.parse(message.content.toString()));
        } catch (error) {
          console.error(`Message ignoré : ${error.message}`);
        }
        channel.ack(message);
      });
      console.log('En écoute sur la file notifications');
    } catch (error) {
      console.error(`RabbitMQ indisponible : ${error.message}`);
      setTimeout(connect, 3000);
    }
  }
  connect();
}
