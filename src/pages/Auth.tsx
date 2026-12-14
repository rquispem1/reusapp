import { useState } from 'react';
import { AlertCircle, Recycle, PlayCircle } from 'lucide-react';
import { supabase, hasSupabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import type { Page } from '@/components/Header';

type Props = { onNavigate: (p: Page) => void };

export default function Auth({ onNavigate }: Props) {
  const { refreshProfile, enterDemo } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!hasSupabase) {
      setLoading(false);
      setError('La creación de cuentas requiere conexión a la base de datos. Usa el Modo Demo para probar la app.');
      return;
    }

    if (mode === 'signup') {
      const { error: err } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName.trim() } },
      });
      setLoading(false);
      if (err) { setError(err.message); return; }
      await refreshProfile();
      onNavigate('home');
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (err) { setError(err.message); return; }
      await refreshProfile();
      onNavigate('home');
    }
  };

  return (
    <div className="section py-12">
      <div className="mx-auto max-w-md">
        <div className="card">
          <div className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 text-white">
              <Recycle className="h-5 w-5" />
            </span>
            <span className="font-sora text-xl font-bold text-ink dark:text-brand-50">ReUsApp</span>
          </div>

          <h1 className="mt-5 font-sora text-2xl font-bold text-ink dark:text-brand-50">
            {mode === 'signup' ? 'Crear cuenta' : 'Entrar'}
          </h1>
          <p className="mt-1 text-sm text-muted dark:text-brand-200">
            {mode === 'signup' ? 'Regístrate para comprar o vender sobrantes.' : 'Bienvenido de vuelta.'}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-brand-50 p-1 dark:bg-brand-700/50">
            <button
              onClick={() => setMode('signup')}
              className={`rounded-lg py-2 text-sm font-medium transition ${mode === 'signup' ? 'bg-white text-brand-700 shadow-sm dark:bg-brand-800 dark:text-brand-50' : 'text-muted dark:text-brand-200'}`}
            >
              Crear cuenta
            </button>
            <button
              onClick={() => setMode('login')}
              className={`rounded-lg py-2 text-sm font-medium transition ${mode === 'login' ? 'bg-white text-brand-700 shadow-sm dark:bg-brand-800 dark:text-brand-50' : 'text-muted dark:text-brand-200'}`}
            >
              Entrar
            </button>
          </div>

          <div className="mt-4 rounded-xl border border-brand-200 bg-brand-50/60 p-3 dark:border-brand-600 dark:bg-brand-700/40">
            <button
              onClick={() => { enterDemo(); onNavigate('home'); }}
              className="btn-accent w-full !py-2.5 text-sm"
            >
              <PlayCircle className="h-4 w-4" /> Probar en Modo Demo (Sin registro)
            </button>
            <p className="mt-1.5 text-center text-[11px] text-muted dark:text-brand-200">
              Explora y prueba todos los flujos sin crear cuenta.
            </p>
          </div>

          <form onSubmit={submit} className="mt-5 space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="label">Nombre</label>
                <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Tu nombre completo" required />
              </div>
            )}
            <div>
              <label className="label">Correo</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tucorreo@ejemplo.com" required />
            </div>
            <div>
              <label className="label">Contraseña</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" minLength={6} required />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Procesando…' : mode === 'signup' ? 'Crear cuenta' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
