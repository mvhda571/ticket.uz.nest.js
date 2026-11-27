import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const link = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${isActive ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-lg font-black text-white">T</span>
            <span className="text-xl font-bold tracking-tight text-slate-900">Ticket<span className="text-teal-600">.uz</span></span>
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={link}>Tadbirlar</NavLink>
            {user && <NavLink to="/cart" className={link}>Savat</NavLink>}
            {user && <NavLink to="/tickets" className={link}>Chiptalarim</NavLink>}
            {user?.role === 'ADMIN' && <NavLink to="/admin" className={link}>Admin</NavLink>}
            {!user ? (
              <>
                <NavLink to="/login" className={link}>Kirish</NavLink>
                <NavLink to="/register" className="ml-1 rounded-lg bg-teal-600 px-3 py-2 text-sm font-medium text-white hover:bg-teal-700">Ro'yxat</NavLink>
              </>
            ) : (
              <button onClick={logout} className="ml-2 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100">
                {user.name} · Chiqish
              </button>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        © 2026 Ticket.uz — Onlayn chipta platformasi
      </footer>
    </div>
  );
}
