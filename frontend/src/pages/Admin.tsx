import { useEffect, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { api, CAT_LABEL, formatDate, formatPrice, type Event, type PaymentSubmission, type Ticket } from '../api';
import { useAuth } from '../AuthContext';
import ConfirmModal from '../components/ConfirmModal';

const empty = {
  title: '',
  description: '',
  category: 'KONSERT',
  imageUrl: '',
  date: '',
  venue: '',
  price: 50000,
  rows: 5,
  seatsPerRow: 8,
};

type PaymentAction = { id: string; action: 'approve' | 'reject' };

function fetchAdminData() {
  return Promise.all([api.events(), api.stats(), api.pendingPayments()]);
}

export default function Admin() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [pending, setPending] = useState<PaymentSubmission[]>([]);
  const [receiptUrls, setReceiptUrls] = useState<Record<string, string>>({});
  const [stats, setStats] = useState({ totalTickets: 0, totalRevenue: 0, byCategory: {} as Record<string, number> });
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [verifyQ, setVerifyQ] = useState('');
  const [verified, setVerified] = useState<{ valid: boolean; ticket: Ticket } | null>(null);
  const [verifyErr, setVerifyErr] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [action, setAction] = useState<PaymentAction | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  async function refresh() {
    try {
      const [nextEvents, nextStats, nextPending] = await fetchAdminData();
      setEvents(nextEvents);
      setStats(nextStats);
      setPending(nextPending);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin ma\'lumotlarini yuklab bo\'lmadi');
    }
  }

  useEffect(() => {
    if (user?.role !== 'ADMIN') return;
    let active = true;
    fetchAdminData().then(([nextEvents, nextStats, nextPending]) => {
      if (!active) return;
      setEvents(nextEvents);
      setStats(nextStats);
      setPending(nextPending);
    }).catch((err: unknown) => {
      if (active) setError(err instanceof Error ? err.message : 'Admin ma\'lumotlarini yuklab bo\'lmadi');
    });
    return () => { active = false; };
  }, [user]);

  useEffect(() => {
    let active = true;
    const urls: string[] = [];
    Promise.all(pending.map(async (payment) => {
      const url = await api.paymentReceipt(payment.id);
      urls.push(url);
      return [payment.id, url] as const;
    })).then((entries) => {
      if (active) setReceiptUrls(Object.fromEntries(entries));
      else urls.forEach(URL.revokeObjectURL);
    }).catch((err: unknown) => {
      if (active) setError(err instanceof Error ? err.message : 'Cheklarni yuklab bo\'lmadi');
    });
    return () => {
      active = false;
      urls.forEach(URL.revokeObjectURL);
    };
  }, [pending]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setMsg('');
    setBusy(true);
    try {
      if (editId) {
        await api.updateEvent(editId, form);
        setMsg('Tadbir yangilandi');
      } else {
        await api.createEvent(form);
        setMsg('Yangi tadbir qo\'shildi');
      }
      setForm(empty);
      setEditId(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tadbir saqlanmadi');
    } finally {
      setBusy(false);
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

  async function removeEvent() {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await api.deleteEvent(deleteTarget);
      setDeleteTarget(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tadbir o\'chirilmadi');
    } finally {
      setBusy(false);
    }
  }

  async function reviewPayment() {
    if (!action) return;
    setBusy(true);
    try {
      if (action.action === 'approve') await api.approvePayment(action.id);
      else await api.rejectPayment(action.id);
      setMsg(action.action === 'approve' ? 'To\'lov tasdiqlandi' : 'To\'lov rad etildi, o\'rindiqlar bo\'shatildi');
      setAction(null);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'To\'lovni ko\'rib chiqib bo\'lmadi');
    } finally {
      setBusy(false);
    }
  }

  async function uploadImage(file?: File) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Rasm hajmi 5 MB dan oshmasligi kerak');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = await api.uploadEventImage(file);
      setForm((current) => ({ ...current, imageUrl: result.imageUrl }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Rasm yuklanmadi');
    } finally {
      setBusy(false);
    }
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
        min={type === 'number' ? (key === 'price' ? 0 : 1) : undefined}
        max={type === 'number' && key !== 'price' ? 100 : undefined}
        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-teal-500"
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: type === 'number' ? Number(e.target.value) : e.target.value })}
        required
      />
    </label>
  );

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />;

  return (
    <div className="fade-up space-y-8">
      <h1 className="text-2xl font-bold">Admin panel</h1>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {msg && <p role="status" className="rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-800">{msg}</p>}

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

      <section className="space-y-3">
        <h2 className="text-lg font-bold">To'lovlarni tasdiqlash ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="rounded-2xl bg-white p-4 text-sm text-slate-500 ring-1 ring-slate-200">Kutilayotgan to'lovlar yo'q.</p>
        ) : pending.map((payment) => (
          <article key={payment.id} className="grid gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:grid-cols-[1fr_240px]">
            <div className="space-y-2">
              <p className="font-semibold">{payment.user.name} · {payment.user.email}</p>
              <p className="text-sm text-slate-500">Yuborilgan: {formatDate(payment.createdAt)}</p>
              {payment.tickets.map((ticket) => (
                <p key={ticket.id} className="text-sm">
                  {ticket.event.title} · Qator {ticket.seat.row}, o'rindiq {ticket.seat.number} · {formatPrice(ticket.event.price)}
                </p>
              ))}
              <div className="flex flex-wrap gap-2 pt-2">
                <button onClick={() => setAction({ id: payment.id, action: 'approve' })} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                  Tasdiqlash
                </button>
                <button onClick={() => setAction({ id: payment.id, action: 'reject' })} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
                  Rad etish
                </button>
              </div>
            </div>
            {receiptUrls[payment.id] ? (
              <button onClick={() => setSelectedReceipt(receiptUrls[payment.id])} className="overflow-hidden rounded-xl border border-slate-200">
                <img src={receiptUrls[payment.id]} alt="To'lov cheki" className="h-48 w-full object-contain" />
                <span className="block bg-slate-50 py-2 text-xs text-slate-600">Kattalashtirish uchun bosing</span>
              </button>
            ) : <p className="self-center text-sm text-slate-400">Chek yuklanmoqda...</p>}
          </article>
        ))}
      </section>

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
        <div className="grid gap-3 sm:grid-cols-2">
          {field('title', 'Nomi')}
          {field('venue', 'Joy')}
          <label className="block text-sm">
            <span className="text-slate-500">Kategoriya</span>
            <select className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {Object.entries(CAT_LABEL).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          {field('date', 'Sana', 'datetime-local')}
          {field('imageUrl', 'Rasm URL yoki yuklangan rasm yo\'li')}
          {field('price', 'Narx', 'number')}
          {field('rows', 'Qatorlar', 'number')}
          {field('seatsPerRow', "O'rindiqlar / qator", 'number')}
          <label className="block text-sm">
            <span className="text-slate-500">Yoki lokal rasm yuklang (JPG/PNG/WEBP, 5 MB gacha)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void uploadImage(e.target.files?.[0])} className="mt-1 block w-full rounded-xl border border-slate-200 p-2" />
          </label>
          <label className="block text-sm sm:col-span-2">
            <span className="text-slate-500">Tavsif</span>
            <textarea className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
        </div>
        <div className="flex gap-2">
          <button disabled={busy} className="rounded-xl bg-teal-600 px-4 py-2 text-white disabled:opacity-60">{editId ? 'Saqlash' : "Qo'shish"}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty); }} className="rounded-xl px-4 py-2 text-slate-500 hover:bg-slate-100">Bekor</button>}
        </div>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Tadbirlar ({events.length})</h2>
        {events.map((event) => (
          <div key={event.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <div>
              <p className="font-semibold">{event.title}</p>
              <p className="text-sm text-slate-500">{CAT_LABEL[event.category] || event.category} · {formatPrice(event.price)} · {event.rows} × {event.seatsPerRow}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => startEdit(event)} className="rounded-lg px-3 py-1.5 text-sm text-teal-700 hover:bg-teal-50">Tahrirlash</button>
              <button onClick={() => setDeleteTarget(event.id)} className="rounded-lg px-3 py-1.5 text-sm text-red-600 hover:bg-red-50">O'chirish</button>
            </div>
          </div>
        ))}
      </section>

      {selectedReceipt && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 p-4" onClick={() => setSelectedReceipt(null)}>
          <button aria-label="Chekni yopish" onClick={() => setSelectedReceipt(null)} className="absolute right-5 top-5 rounded-full bg-white px-3 py-2 text-slate-900">✕</button>
          <img src={selectedReceipt} alt="To'lov cheki kattalashtirilgan" className="max-h-[90vh] max-w-[95vw] rounded-xl bg-white object-contain" />
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Tadbirni o'chirish"
        description="Rozimisiz? Tasdiqlansinmi? Tadbir va unga tegishli o'rindiqlar o'chiriladi."
        confirmLabel={busy ? 'O\'chirilmoqda...' : 'Ha, o\'chirish'}
        danger
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={removeEvent}
      />
      <ConfirmModal
        open={Boolean(action)}
        title={action?.action === 'approve' ? "To'lovni tasdiqlash" : "To'lovni rad etish"}
        description={action?.action === 'approve'
          ? "Rozimisiz? Tasdiqlansinmi? Chipta PAID bo'ladi va QR-kod yaratiladi."
          : "Rozimisiz? Tasdiqlansinmi? So'rov rad etiladi va o'rindiqlar bo'shatiladi."}
        confirmLabel={busy ? 'Bajarilmoqda...' : action?.action === 'approve' ? 'Ha, tasdiqlash' : 'Ha, rad etish'}
        danger={action?.action === 'reject'}
        busy={busy}
        onCancel={() => setAction(null)}
        onConfirm={reviewPayment}
      />
    </div>
  );
}
