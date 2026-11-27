import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, formatDate, formatPrice, type Ticket } from '../api';
import { useAuth } from '../AuthContext';

export default function MyTickets() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    if (!user) { nav('/login'); return; }
    api.myTickets().then(setTickets).catch(console.error);
  }, [user, nav]);

  return (
    <div className="fade-up space-y-4">
      <h1 className="text-2xl font-bold">Mening chiptalarim</h1>
      {tickets.length === 0 ? (
        <p className="text-slate-500">Hali chipta sotib olinmagan.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {tickets.map((t) => (
            <div key={t.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{t.event.title}</p>
                  <p className="text-sm text-slate-500">{t.event.venue}</p>
                  <p className="text-sm text-slate-500">{formatDate(t.event.date)}</p>
                  <p className="mt-1 text-sm">Qator <b>{t.seat.row}</b>, o'rindiq <b>{t.seat.number}</b></p>
                  <p className="text-sm font-medium text-teal-700">{formatPrice(t.event.price)}</p>
                  <span className={`mt-2 inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
                    t.status === 'PAID'
                      ? 'bg-emerald-50 text-emerald-700'
                      : t.status === 'PENDING'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-red-50 text-red-700'
                  }`}>
                    {t.status === 'PAID' ? 'Tasdiqlandi' : t.status === 'PENDING' ? 'Admin tasdig\'ini kutmoqda' : 'Rad etildi'}
                  </span>
                </div>
                {t.status === 'PAID' && t.qrCode && (
                  <img src={t.qrCode} alt="QR" className="h-28 w-28 rounded-lg bg-white" />
                )}
              </div>
              <p className="mt-3 break-all text-xs text-slate-400">ID: {t.id}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
