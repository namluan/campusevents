const describe = ({ type, data }) => {
  const places = data.seats > 1 ? `${data.seats} places` : '1 place';
  const event = data.eventTitle ?? `l’événement ${data.eventId}`;
  if (type === 'booking.created') return `${data.name} a réservé ${places} pour « ${event} »`;
  if (type === 'booking.cancelled') return `${data.name} a annulé ${places} pour « ${event} »`;
  return null;
};

export function createFeed(size = 50) {
  const notifications = [];
  return {
    add(message) {
      const text = describe(message);
      if (!text) return null;
      const notification = { type: message.type, text, email: message.data.email, at: message.at };
      notifications.unshift(notification);
      notifications.length = Math.min(notifications.length, size);
      return notification;
    },
    list: (email) => (email ? notifications.filter((n) => n.email === email) : notifications),
  };
}
