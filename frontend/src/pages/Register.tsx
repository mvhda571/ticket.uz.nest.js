import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function Register() {
  const { setAuth } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.register({ name, email, password });
      setAuth(res.access_token, res.user);
      nav('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xato');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md fade-up">
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold">Ro'yxatdan o'tish</h1>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-teal-500" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ismingiz" required />
        <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-teal-500" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-teal-500" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Parol" required minLength={6} />
        <button disabled={loading} className="w-full rounded-xl bg-teal-600 py-2.5 font-medium text-white hover:bg-teal-700 disabled:opacity-60">
          {loading ? '...' : "Ro'yxatdan o'tish"}
        </button>
        <p className="text-center text-sm text-slate-500">
          Hisobingiz bormi? <Link to="/login" className="text-teal-600">Kirish</Link>
        </p>
      </form>
    </div>
  );
}
