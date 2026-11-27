import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, formatPrice, type CartItem, type Ticket } from '../api';
import { useAuth } from '../AuthContext';

export default function Cart() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [showPay, setShowPay] = useState(false);
  const [card, setCard] = useState('');
  const [loading, setLoading] = useState(false);
  const [paid, setPaid] = useState<Ticket[] | null>(null);
  const [error, setError] = useState('');

  const load = () => api.cart().then(setItems).catch(console.error);

  useEffect(() => {
    if (!user) { nav('/login'); return; }
    load();
  }, [user]);

  const total = items.reduce((s, i) => s + i.seat.event.price, 0);

  async function remove(seatId: string) {
    await api.removeFromCart(seatId);
    load();
  }

  async function onPay(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.pay(card);
      setPaid(res.tickets);
      setShowPay(false);
      setItems([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'To\'lov xatosi');
    } finally {
      setLoading(false);
    }
  }

  if (paid) {
    return (
      <div className="fade-up space-y-4">
        <div className="rounded-2xl bg-emerald-50 p-6 text-center ring-1 ring-emerald-200">
          <h1 className="text-2xl font-bold text-emerald-800">To'lov muvaffaqiyatli!</h1>
          <p className="mt-1 text-emerald-700">Elektron chiptalaringiz tayyor</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {paid.map((t) => (
            <div key={t.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <p className="font-semibold">{t.event.title}</p>
              <p className="text-sm text-slate-500">Qator {t.seat.row}, o'rindiq {t.seat.number}</p>
              <p className="mt-1 text-xs text-slate-400">{t.id}</p>
              <img src={t.qrCode} alt="QR" className="mx-auto mt-3 h-40 w-40" />
            </div>
          ))}
        </div>
        <Link to="/tickets" className="inline-block rounded-xl bg-teal-600 px-5 py-2.5 text-white">Chiptalarim</Link>
      </div>
    );
  }

  return (
    <div className="fade-up space-y-4">
      <h1 className="text-2xl font-bold">Savat</h1>
      {items.length === 0 ? (
        <p className="text-slate-500">Savat bo'sh. <Link to="/" className="text-teal-600">Tadbirlarni ko'rish</Link></p>
      ) : (
        <>
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
              <div>
                <p className="font-semibold">{item.seat.event.title}</p>
                <p className="text-sm text-slate-500">Qator {item.seat.row}, o'rindiq {item.seat.number}</p>
                <p className="text-sm font-medium text-teal-700">{formatPrice(item.seat.event.price)}</p>
                <p className="text-xs text-amber-600">Band: {new Date(item.lockedUntil).toLocaleTimeString('uz-UZ')}</p>
              </div>
              <button onClick={() => remove(item.seatId)} className="rounded-lg px-3 py-1.5 text-sm text-red-600 hover:bg-red-50">Olib tashlash</button>
            </div>
          ))}
          <div className="flex items-center justify-between rounded-2xl bg-slate-900 p-4 text-white">
            <span className="text-lg font-bold">Jami: {formatPrice(total)}</span>
            <button onClick={() => setShowPay(true)} className="rounded-xl bg-amber-400 px-5 py-2.5 font-semibold text-slate-900 hover:bg-amber-300">
              To'lash
            </button>
          </div>
        </>
      )}

      {showPay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={onPay} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Payme / Click</h2>
              <button type="button" onClick={() => setShowPay(false)} className="text-slate-400">✕</button>
            </div>
            <p className="text-sm text-slate-500">Test to'lov — istalgan 16 xonali karta raqamini kiriting</p>
            <p className="font-semibold text-teal-700">{formatPrice(total)}</p>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <input
              value={card}
              onChange={(e) => setCard(e.target.value)}
              placeholder="8600 **** **** ****"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-teal-500"
              required
              minLength={12}
            />
            <button disabled={loading} className="w-full rounded-xl bg-teal-600 py-2.5 font-medium text-white hover:bg-teal-700">
              {loading ? 'To\'lanmoqda...' : "To'lash"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
