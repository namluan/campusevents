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
  };
}
