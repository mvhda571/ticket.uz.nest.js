import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, CAT_LABEL, formatDate, formatPrice, type Event, type Seat } from '../api';
import { useAuth } from '../AuthContext';

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const nav = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [ownedSeatIds, setOwnedSeatIds] = useState<Set<string>>(new Set());
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => {
    if (!id) return;
    Promise.all([api.event(id), user ? api.cart() : Promise.resolve([])])
      .then(([nextEvent, cart]) => {
        setEvent(nextEvent);
        setOwnedSeatIds(new Set(cart.map((item) => item.seatId)));
      })
      .catch(console.error);
  };

  useEffect(load, [id, user]);

  const rows = useMemo(() => {
    if (!event?.seats) return [] as Seat[][];
    const map = new Map<number, Seat[]>();
    for (const s of event.seats) {
      if (!map.has(s.row)) map.set(s.row, []);
      map.get(s.row)!.push(s);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([, seats]) => seats);
  }, [event]);

  async function selectSeat(seat: Seat) {
    if (!user) {
      nav('/login');
      return;
    }
    if (seat.status === 'SOLD') return;
    if (seat.status === 'LOCKED' && !ownedSeatIds.has(seat.id)) {
      setMsg('Bu o\'rindiq band qilingan');
      return;
    }
    setBusy(seat.id);
    setMsg('');
    try {
      if (seat.status === 'LOCKED' && ownedSeatIds.has(seat.id)) {
        await api.removeFromCart(seat.id);
        setMsg('O\'rindiq savatdan olib tashlandi');
      } else {
        await api.addToCart(seat.id);
        setMsg('O\'rindiq savatga qo\'shildi (10 daqiqa band)');
      }
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Xato');
    } finally {
      setBusy(null);
    }
  }

  function seatClass(seat: Seat) {
    if (seat.status === 'SOLD') return 'bg-slate-300 text-slate-500 cursor-not-allowed';
    if (seat.status === 'LOCKED' && ownedSeatIds.has(seat.id)) return 'bg-sky-500 text-white seat-selected';
    if (seat.status === 'LOCKED') return 'bg-rose-500 text-white cursor-not-allowed';
    return 'bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer';
  }

  if (!event) return <p className="text-slate-500">Yuklanmoqda...</p>;

  return (
    <div className="fade-up space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <img
          src={event.imageUrl}
          alt={event.title}
          onError={(e) => { e.currentTarget.src = '/event-placeholder.svg'; }}
          className="aspect-video w-full rounded-2xl object-cover shadow"
        />
        <div className="space-y-3">
          <span className="inline-block rounded-md bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700">
            {CAT_LABEL[event.category]}
          </span>
          <h1 className="text-3xl font-bold">{event.title}</h1>
          <p className="text-slate-600">{event.description}</p>
          <p className="text-sm text-slate-500">📍 {event.venue}</p>
          <p className="text-sm text-slate-500">📅 {formatDate(event.date)}</p>
          <p className="text-2xl font-bold text-teal-700">{formatPrice(event.price)}</p>
          <Link to="/cart" className="inline-block rounded-xl bg-teal-600 px-5 py-2.5 font-medium text-white hover:bg-teal-700">
            Savatga o'tish
          </Link>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-4 text-xl font-bold">O'rindiqlar xaritasi</h2>
        <div className="mb-4 flex flex-wrap gap-4 text-sm">
          <span className="flex items-center gap-2"><span className="h-4 w-4 rounded bg-emerald-500" /> Bo'sh</span>
          <span className="flex items-center gap-2"><span className="h-4 w-4 rounded bg-sky-500" /> Tanlangan</span>
          <span className="flex items-center gap-2"><span className="h-4 w-4 rounded bg-rose-500" /> Band</span>
          <span className="flex items-center gap-2"><span className="h-4 w-4 rounded bg-slate-300" /> Sotilgan</span>
        </div>
        {msg && <p className="mb-3 rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-800">{msg}</p>}
        <div className="mb-4 rounded-lg bg-slate-800 py-2 text-center text-sm text-white">SAHNA / EKRAN</div>
        <div className="space-y-2 overflow-x-auto">
          {rows.map((rowSeats, idx) => (
            <div key={idx} className="flex items-center justify-center gap-1.5">
              <span className="w-8 text-xs text-slate-400">{rowSeats[0]?.row}</span>
              {rowSeats.map((seat) => (
                <button
                  key={seat.id}
                  disabled={busy === seat.id || seat.status === 'SOLD' || (seat.status === 'LOCKED' && !ownedSeatIds.has(seat.id))}
                  onClick={() => selectSeat(seat)}
                  className={`h-8 w-8 rounded-md text-xs font-semibold transition ${seatClass(seat)}`}
                  title={`Qator ${seat.row}, o'rindiq ${seat.number}`}
                >
                  {seat.number}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
