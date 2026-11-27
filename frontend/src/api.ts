const API = '/api';

async function req<T>(path: string, opts?: RequestInit): Promise<T> {
  const isFormData = opts?.body instanceof FormData;
  const res = await fetch(`${API}${path}`, {
    ...opts,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(localStorage.getItem('token') ? { Authorization: `Bearer ${localStorage.getItem('token')}` } : {}),
      ...opts?.headers,
    },
  });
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
};
export type CartItem = {
  id: string; seatId: string; lockedUntil: string;
  seat: Seat & { event: Event };
};
export type Ticket = {
  id: string; qrCode: string; status: string; paidAt: string | null;
  event: Event; seat: Seat;
  user?: { name: string; email: string };
};
export type PaymentInfo = { cardNumber: string; cardHolder: string };
export type PaymentSubmission = {
  id: string;
  status: string;
  createdAt: string;
  user: User;
  tickets: Ticket[];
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
  uploadEventImage: (file: File) => {
    const form = new FormData();
    form.append('image', file);
    return req<{ imageUrl: string }>('/events/upload', { method: 'POST', body: form });
  },
  cart: () => req<CartItem[]>('/cart'),
  addToCart: (seatId: string) => req<CartItem[]>('/cart/add', { method: 'POST', body: JSON.stringify({ seatId }) }),
  removeFromCart: (seatId: string) => req<CartItem[]>(`/cart/${seatId}`, { method: 'DELETE' }),
  paymentInfo: () => req<PaymentInfo>('/tickets/payment-info'),
  pay: (receipt: File) => {
    const form = new FormData();
    form.append('receipt', receipt);
    return req<{ message: string; submissionId: string; status: string }>('/tickets/pay', { method: 'POST', body: form });
  },
  myTickets: () => req<Ticket[]>('/tickets/my'),
  pendingPayments: () => req<PaymentSubmission[]>('/tickets/payments/pending'),
  approvePayment: (id: string) => req(`/tickets/payments/${id}/approve`, { method: 'POST' }),
  rejectPayment: (id: string) => req(`/tickets/payments/${id}/reject`, { method: 'POST' }),
  paymentReceipt: async (id: string) => {
    const res = await fetch(`${API}/tickets/payments/${id}/receipt`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    });
    if (!res.ok) throw new Error('To\'lov cheki yuklanmadi');
    return URL.createObjectURL(await res.blob());
  },
  stats: () => req<{ totalTickets: number; totalRevenue: number; byCategory: Record<string, number> }>('/tickets/stats'),
  verify: (q: string) => req<{ valid: boolean; ticket: Ticket }>(`/tickets/verify?q=${encodeURIComponent(q)}`),
};

export const CAT_LABEL: Record<string, string> = {
  KONSERT: 'Konsert', KINO: 'Kino', SPORT: 'Sport', TEATR: 'Teatr', BOSHQA: 'Boshqa',
};

export function formatPrice(n: number) {
  return new Intl.NumberFormat('uz-UZ').format(n) + " so'm";
}

export function formatDate(d: string) {
  return new Date(d).toLocaleString('uz-UZ', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}
