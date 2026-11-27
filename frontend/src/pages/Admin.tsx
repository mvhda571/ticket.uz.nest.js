import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, CAT_LABEL, formatPrice, type Event, type Ticket } from '../api';
import { useAuth } from '../AuthContext';

const empty = {
  title: '', description: '', category: 'KONSERT', imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800',
  date: '', venue: '', price: 50000, rows: 5, seatsPerRow: 8,
};

export default function Admin() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [stats, setStats] = useState({ totalTickets: 0, totalRevenue: 0, byCategory: {} as Record<string, number> });
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [verifyQ, setVerifyQ] = useState('');
  const [verified, setVerified] = useState<{ valid: boolean; ticket: Ticket } | null>(null);
  const [verifyErr, setVerifyErr] = useState('');
  const [msg, setMsg] = useState('');

  const refresh = () => {
    api.events().then(setEvents);
    api.stats().then(setStats);
  };

  useEffect(() => {
    if (!user) { nav('/login'); return; }
    if (user.role !== 'ADMIN') { nav('/'); return; }
    refresh();
  }, [user]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      if (editId) {
        const { rows, seatsPerRow, ...rest } = form;
        await api.updateEvent(editId, rest);
        setMsg('Tadbir yangilandi');
      } else {
        await api.createEvent(form);
        setMsg('Yangi tadbir qo\'shildi');
      }
      setForm(empty);
      setEditId(null);
      refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Xato');
    }
  }

  function startEdit(ev: Event) {
    setEditId(ev.id);
    setForm({
      title: ev.title,
      description: ev.description,
      category: ev.category,
      imageUrl: ev.imageUrl,
      date: ev.date.slice(0, 16),
      venue: ev.venue,
      price: ev.price,
      rows: ev.rows,
      seatsPerRow: ev.seatsPerRow,
    });
  }

  async function remove(id: string) {
    if (!confirm("Tadbirni o'chirishni tasdiqlaysizmi?")) return;
    await api.deleteEvent(id);
    refresh();
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault();
    setVerifyErr('');
    setVerified(null);
    try {
      setVerified(await api.verify(verifyQ));
    } catch (err) {
      setVerifyErr(err instanceof Error ? err.message : 'Topilmadi');
    }
  }

  const field = (key: keyof typeof empty, label: string, type = 'text') => (
    <label className="block text-sm">
      <span className="text-slate-500">{label}</span>
      <input
        type={type}
        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-teal-500"
        value={form[key] as string | number}
        onChange={(e) => setForm({ ...form, [key]: type === 'number' ? Number(e.target.value) : e.target.value })}
        required
      />
    </label>
  );

  return (
    <div className="fade-up space-y-8">
      <h1 className="text-2xl font-bold">Admin panel</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-teal-600 p-5 text-white shadow">
          <p className="text-sm text-teal-100">Sotilgan chiptalar</p>
          <p className="text-3xl font-bold">{stats.totalTickets}</p>
        </div>
        <div className="rounded-2xl bg-amber-400 p-5 text-slate-900 shadow sm:col-span-2">
          <p className="text-sm">Umumiy tushum</p>
          <p className="text-3xl font-bold">{formatPrice(stats.totalRevenue)}</p>
        </div>
      </div>

      <form onSubmit={onVerify} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-3 text-lg font-bold">Chipta tekshiruvi (Verify)</h2>
        <div className="flex flex-wrap gap-2">
          <input value={verifyQ} onChange={(e) => setVerifyQ(e.target.value)} placeholder="Chipta ID yoki QR ma'lumot" className="min-w-[240px] flex-1 rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-teal-500" required />
          <button className="rounded-xl bg-slate-900 px-4 py-2 text-white">Tekshirish</button>
        </div>
        {verifyErr && <p className="mt-2 text-sm text-red-600">{verifyErr}</p>}
        {verified && (
          <div className="mt-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
            <p className="font-bold">✓ Haqiqiy chipta</p>
            <p>{verified.ticket.event.title}</p>
            <p>Qator {verified.ticket.seat.row}, o'rindiq {verified.ticket.seat.number}</p>
            <p>Status: {verified.ticket.status}</p>
            {verified.ticket.user && <p>Egasi: {verified.ticket.user.name} ({verified.ticket.user.email})</p>}
          </div>
        )}
      </form>

      <form onSubmit={onSubmit} className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-bold">{editId ? 'Tadbirni tahrirlash' : 'Yangi tadbir'}</h2>
        {msg && <p className="text-sm text-teal-700">{msg}</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          {field('title', 'Nomi')}
          {field('venue', 'Joy')}
          <label className="block text-sm">
            <span className="text-slate-500">Kategoriya</span>
            <select className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {Object.entries(CAT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          {field('date', 'Sana', 'datetime-local')}
          {field('imageUrl', 'Rasm URL')}
          {field('price', 'Narx', 'number')}
          {!editId && field('rows', 'Qatorlar', 'number')}
          {!editId && field('seatsPerRow', "O'rindiqlar / qator", 'number')}
          <label className="block text-sm sm:col-span-2">
            <span className="text-slate-500">Tavsif</span>
            <textarea className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
        </div>
        <div className="flex gap-2">
          <button className="rounded-xl bg-teal-600 px-4 py-2 text-white">{editId ? 'Saqlash' : "Qo'shish"}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }} className="rounded-xl px-4 py-2 text-slate-500 hover:bg-slate-100">Bekor</button>}
        </div>
      </form>

      <div className="space-y-3">
        <h2 className="text-lg font-bold">Tadbirlar ({events.length})</h2>
        {events.map((ev) => (
          <div key={ev.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div>
              <p className="font-semibold">{ev.title}</p>
              <p className="text-sm text-slate-500">{CAT_LABEL[ev.category]} · {formatPrice(ev.price)}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => startEdit(ev)} className="rounded-lg px-3 py-1.5 text-sm text-teal-700 hover:bg-teal-50">Tahrirlash</button>
              <button onClick={() => remove(ev.id)} className="rounded-lg px-3 py-1.5 text-sm text-red-600 hover:bg-red-50">O'chirish</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
