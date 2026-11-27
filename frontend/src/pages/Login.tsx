import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function Login() {
  const { setAuth } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('user@ticket.uz');
  const [password, setPassword] = useState('user123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.login({ email, password });
      setAuth(res.access_token, res.user);
      nav(res.user.role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xato');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md fade-up">
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold">Kirish</h1>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-teal-500" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-teal-500" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Parol" required />
        <button disabled={loading} className="w-full rounded-xl bg-teal-600 py-2.5 font-medium text-white hover:bg-teal-700 disabled:opacity-60">
          {loading ? '...' : 'Kirish'}
        </button>
        <p className="text-center text-sm text-slate-500">
          Hisob yo'qmi? <Link to="/register" className="text-teal-600">Ro'yxatdan o'tish</Link>
        </p>
      </form>
    </div>
  );
}
