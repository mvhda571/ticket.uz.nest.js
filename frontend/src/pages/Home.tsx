import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, CAT_LABEL, formatDate, formatPrice, type Event } from '../api';

const CATS = ['ALL', 'KONSERT', 'KINO', 'SPORT', 'TEATR'];

export default function Home() {
  const [events, setEvents] = useState<Event[]>([]);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      api.events(category, search)
        .then(setEvents)
        .catch(console.error)
        .finally(() => setLoading(false));
    }, search ? 250 : 0);
    return () => clearTimeout(t);
  }, [category, search]);

  return (
    <div className="fade-up space-y-6">
      <div className="rounded-2xl bg-gradient-to-br from-teal-700 via-teal-600 to-cyan-600 px-6 py-10 text-white shadow-lg">
        <h1 className="text-3xl font-bold md:text-4xl">Konsert, kino, teatr va sport chiptalari</h1>
        <p className="mt-2 max-w-xl text-teal-50">Ticket.uz orqali o'zingizga mos o'rindiqni tanlang va bir zumda elektron chipta oling.</p>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tadbir nomi yoki manzil bo'yicha qidirish..."
          className="mt-6 w-full max-w-lg rounded-xl border-0 bg-white/95 px-4 py-3 text-slate-800 shadow outline-none ring-2 ring-transparent focus:ring-amber-300"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              category === c ? 'bg-teal-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {c === 'ALL' ? 'Barchasi' : CAT_LABEL[c]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-slate-500">Yuklanmoqda...</p>
      ) : events.length === 0 ? (
        <p className="text-slate-500">Tadbir topilmadi.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((ev, i) => (
            <Link
              key={ev.id}
              to={`/events/${ev.id}`}
              className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-md"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={ev.imageUrl}
                  alt={ev.title}
                  onError={(e) => { e.currentTarget.src = '/event-placeholder.svg'; }}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="space-y-2 p-4">
                <span className="inline-block rounded-md bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700">
                  {CAT_LABEL[ev.category] || ev.category}
                </span>
                <h2 className="line-clamp-2 font-semibold text-slate-900">{ev.title}</h2>
                <p className="text-sm text-slate-500">{ev.venue}</p>
                <p className="text-sm text-slate-500">{formatDate(ev.date)}</p>
                <p className="font-bold text-teal-700">{formatPrice(ev.price)}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
