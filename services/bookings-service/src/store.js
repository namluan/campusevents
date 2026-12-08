export function createStore() {
  const bookings = new Map();
  let nextId = 1;

  const find = (eventId, email) => [...bookings.values()].find((b) => b.eventId === eventId && b.email === email);

  return {
    listByEmail: (email) => [...bookings.values()].filter((b) => b.email === email),
    exists: (eventId, email) => Boolean(find(eventId, email)),
    add({ eventId, name, email, seats }) {
      const booking = { id: nextId++, eventId, name, email, seats, createdAt: new Date().toISOString() };
      bookings.set(booking.id, booking);
      return booking;
    },
    remove(id) {
      const booking = bookings.get(id) ?? null;
      bookings.delete(id);
      return booking;
    },
    restore: (booking) => bookings.set(booking.id, booking),
  };
}
