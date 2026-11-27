import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, formatPrice, type CartItem, type PaymentInfo } from '../api';
import { useAuth } from '../AuthContext';
import ConfirmModal from '../components/ConfirmModal';

export default function Cart() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [showPay, setShowPay] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo | null>(null);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<CartItem | null>(null);
  const [error, setError] = useState('');

  const load = () => api.cart().then(setItems).catch((err: unknown) => setError(err instanceof Error ? err.message : 'Savat yuklanmadi'));

  useEffect(() => {
    if (!user) { nav('/login'); return; }
    load();
  }, [user, nav]);

  const total = items.reduce((sum, item) => sum + item.seat.event.price, 0);

  async function openPayment() {
    setError('');
    try {
      setPaymentInfo(await api.paymentInfo());
      setReceipt(null);
      setShowPay(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'To\'lov rekvizitlari olinmadi');
    }
  }

  async function removeSeat() {
    if (!removeTarget) return;
    try {
      await api.removeFromCart(removeTarget.seatId);
      setRemoveTarget(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'O\'rindiq o\'chirilmadi');
    }
  }

  function onPay(e: FormEvent) {
    e.preventDefault();
    if (!receipt) {
      setError('To\'lov chekini yuklang');
      return;
    }
    setError('');
    setConfirmSend(true);
  }

  async function submitPayment() {
    if (!receipt) return;
    setLoading(true);
    setError('');
    try {
      await api.pay(receipt);
      setSubmitted(true);
      setConfirmSend(false);
      setShowPay(false);
      setItems([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Chek yuborilmadi');
      setConfirmSend(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fade-up space-y-4">
      <h1 className="text-2xl font-bold">Savat</h1>
      {submitted && (
        <div className="rounded-2xl bg-amber-50 p-6 ring-1 ring-amber-200">
          <h2 className="text-xl font-bold text-amber-900">To'lov cheki yuborildi</h2>
          <p className="mt-1 text-amber-800">To'lov cheki yuborildi, Admin tasdiqlashini kuting</p>
          <Link to="/tickets" className="mt-4 inline-block rounded-xl bg-teal-600 px-4 py-2 text-white">Holatini ko'rish</Link>
        </div>
      )}
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {!submitted && (items.length === 0 ? (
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
              <button onClick={() => setRemoveTarget(item)} className="rounded-lg px-3 py-1.5 text-sm text-red-600 hover:bg-red-50">Olib tashlash</button>
            </div>
          ))}
          <div className="flex items-center justify-between rounded-2xl bg-slate-900 p-4 text-white">
            <span className="text-lg font-bold">Jami: {formatPrice(total)}</span>
            <button onClick={openPayment} className="rounded-xl bg-amber-400 px-5 py-2.5 font-semibold text-slate-900 hover:bg-amber-300">
              To'lov qilish
            </button>
          </div>
        </>
      ))}

      {showPay && paymentInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={onPay} className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">To'lov rekvizitlari</h2>
              <button type="button" onClick={() => setShowPay(false)} aria-label="Yopish" className="text-slate-400">✕</button>
            </div>
            <div className="rounded-xl bg-teal-50 p-4 text-teal-950">
              <p className="text-sm text-teal-800">Karta egasi</p>
              <p className="font-semibold">{paymentInfo.cardHolder}</p>
              <p className="mt-3 text-sm text-teal-800">Karta raqami</p>
              <p className="text-xl font-bold tracking-wider">{paymentInfo.cardNumber}</p>
            </div>
            <p className="font-semibold text-teal-700">To'lov summasi: {formatPrice(total)}</p>
            <label className="block text-sm font-medium text-slate-700">
              To'lov cheki (JPG, PNG yoki WEBP, 5 MB gacha)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  if (file && file.size > 5 * 1024 * 1024) {
                    setReceipt(null);
                    setError('Rasm hajmi 5 MB dan oshmasligi kerak');
                    return;
                  }
                  setError('');
                  setReceipt(file);
                }}
                className="mt-2 block w-full rounded-xl border border-slate-200 p-2"
              />
            </label>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button disabled={loading} className="w-full rounded-xl bg-teal-600 py-2.5 font-medium text-white hover:bg-teal-700 disabled:opacity-60">
              To'lovni yuborish
            </button>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(removeTarget)}
        title="O'rindiqni savatdan olib tashlash"
        description="Rozimisiz? Tasdiqlansinmi? Tanlangan o'rindiq bo'shatiladi."
        confirmLabel="Ha, olib tashlash"
        danger
        busy={loading}
        onCancel={() => setRemoveTarget(null)}
        onConfirm={removeSeat}
      />
      <ConfirmModal
        open={confirmSend}
        title="To'lov chekini yuborish"
        description="Rozimisiz? Tasdiqlansinmi? Chek yuborilgach, o'rindiqlar admin qarorigacha band bo'ladi."
        confirmLabel={loading ? 'Yuborilmoqda...' : 'Ha, yuborish'}
        busy={loading}
        onCancel={() => setConfirmSend(false)}
        onConfirm={submitPayment}
      />
    </div>
  );
}
