const API = '/api';

function headers() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, { ...opts, headers: { ...headers(), ...opts?.headers } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Xatolik yuz berdi');
  return data as T;
}

export type User = { id: string; email: string; name: string; role: string };
export type Event = {
  id: string; title: string; description: string; category: string;
  imageUrl: string; date: string; venue: string; price: number;
  rows: number; seatsPerRow: number;
  seats?: Seat[];
  _count?: { seats: number };
};
export type Seat = {
  id: string; row: number; number: number; status: string;
  lockedBy?: string | null;
};
export type CartItem = {
  id: string; seatId: string; lockedUntil: string;
  seat: Seat & { event: Event };
};
export type Ticket = {
  id: string; qrCode: string; status: string; paidAt: string;
  event: Event; seat: Seat;
  user?: { name: string; email: string };
};

export const api = {
  register: (body: { email: string; password: string; name: string }) =>
    req<{ access_token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    req<{ access_token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  events: (category?: string, search?: string) => {
    const q = new URLSearchParams();
    if (category && category !== 'ALL') q.set('category', category);
    if (search) q.set('search', search);
    const s = q.toString();
    return req<Event[]>(`/events${s ? `?${s}` : ''}`);
  },
  event: (id: string) => req<Event>(`/events/${id}`),
  createEvent: (body: object) => req<Event>('/events', { method: 'POST', body: JSON.stringify(body) }),
  updateEvent: (id: string, body: object) => req<Event>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteEvent: (id: string) => req(`/events/${id}`, { method: 'DELETE' }),
  cart: () => req<CartItem[]>('/cart'),
  addToCart: (seatId: string) => req<CartItem[]>('/cart/add', { method: 'POST', body: JSON.stringify({ seatId }) }),
  removeFromCart: (seatId: string) => req<CartItem[]>(`/cart/${seatId}`, { method: 'DELETE' }),
  pay: (cardNumber: string) =>
    req<{ message: string; tickets: Ticket[] }>('/tickets/pay', { method: 'POST', body: JSON.stringify({ cardNumber }) }),
  myTickets: () => req<Ticket[]>('/tickets/my'),
  stats: () => req<{ totalTickets: number; totalRevenue: number; byCategory: Record<string, number> }>('/tickets/stats'),
  verify: (q: string) => req<{ valid: boolean; ticket: Ticket }>(`/tickets/verify?q=${encodeURIComponent(q)}`),
};

export const CAT_LABEL: Record<string, string> = {
  KONSERT: 'Konsert', KINO: 'Kino', SPORT: 'Sport', TEATR: 'Teatr',
};

export function formatPrice(n: number) {
  return new Intl.NumberFormat('uz-UZ').format(n) + " so'm";
}

export function formatDate(d: string) {
  return new Date(d).toLocaleString('uz-UZ', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}
