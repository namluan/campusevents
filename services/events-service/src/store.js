const inDays = (days, hour) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

export function createStore(seed = true) {
  const events = new Map();
  let nextId = 1;

  const add = ({ title, location, date, capacity }) => {
    const event = { id: nextId++, title, location, date, capacity, seatsLeft: capacity };
    events.set(event.id, event);
    return event;
  };

  if (seed) {
    add({ title: 'Conférence Kubernetes', location: 'Amphi A', date: inDays(7, 18), capacity: 80 });
    add({ title: 'Tournoi d’échecs', location: 'Foyer', date: inDays(12, 14), capacity: 16 });
    add({ title: 'Atelier Docker', location: 'Salle B204', date: inDays(15, 10), capacity: 2 });
  }

  return {
    list: () => [...events.values()].sort((a, b) => a.date.localeCompare(b.date)),
    get: (id) => events.get(id) ?? null,
    add,
    reserve(id) {
      const event = events.get(id);
      if (!event || event.seatsLeft === 0) return null;
      event.seatsLeft -= 1;
      return event;
    },
    release(id) {
      const event = events.get(id);
      if (!event) return null;
      event.seatsLeft = Math.min(event.seatsLeft + 1, event.capacity);
      return event;
    },
  };
}
