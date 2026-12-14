import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, hasSupabase, type Profile } from '@/lib/supabase';

const DEMO_USER_ID = '00000000-0000-0000-0000-000000000000';

const DEMO_PROFILE: Profile = {
  id: DEMO_USER_ID,
  full_name: 'Usuario Demo',
  phone: '+51 999 999 999',
  role: 'user',
  verified: true,
  doc_type: 'RUC',
  doc_number: '20512345678',
  org_name: 'Cuenta Demo ReUsApp',
  buyer_verified: true,
  seller_verified: true,
};

type AuthContextType = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  isDemo: boolean;
  enterDemo: () => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  session: null,
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  isDemo: false,
  enterDemo: () => {},
  refreshProfile: async () => {},
  signOut: async () => {},
});

// Usuario local de demo: apunta al id del perfil demo y no toca Supabase Auth.
function createDemoUser(): User {
  return {
    id: DEMO_USER_ID,
    aud: 'authenticated',
    role: 'authenticated',
    email: 'demo@reusapp.pe',
    app_metadata: { provider: 'demo' },
    user_metadata: { full_name: 'Usuario Demo' },
  } as unknown as User;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  // Modo demo persistente entre recargas
  useEffect(() => {
    if (localStorage.getItem('reusapp-demo') === '1') {
      setIsDemo(true);
      setProfile(DEMO_PROFILE);
    }
  }, []);

  const loadProfile = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, phone, role, verified, doc_type, doc_number, org_name, buyer_verified, seller_verified')
      .eq('id', uid)
      .maybeSingle();
    setProfile((data as Profile | null) ?? null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (isDemo) {
      setProfile(DEMO_PROFILE);
      return;
    }
    if (session?.user?.id) await loadProfile(session.user.id);
  }, [session, loadProfile, isDemo]);

  useEffect(() => {
    if (isDemo || !hasSupabase) {
      // Sin conexión a la base (o en demo), el usuario demo precargado entra solo
      if (!isDemo) enterDemo();
      setLoading(false);
      return;
    }
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (data.session?.user?.id) {
        loadProfile(data.session.user.id).finally(() => setLoading(false));
      } else {
        // Sin sesión real: entra automáticamente al Modo Demo (usuario precargado)
        enterDemo();
        setLoading(false);
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      if (sess?.user?.id) {
        loadProfile(sess.user.id).finally(() => setLoading(false));
      } else {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile, isDemo, enterDemo]);

  const enterDemo = useCallback(() => {
    localStorage.setItem('reusapp-demo', '1');
    setIsDemo(true);
    setProfile(DEMO_PROFILE);
  }, []);

  const signOut = useCallback(async () => {
    localStorage.removeItem('reusapp-demo');
    setIsDemo(false);
    setProfile(null);
    if (hasSupabase) await supabase.auth.signOut();
  }, []);

  // En demo, el usuario existe pero sin sesión real de Supabase
  const user = isDemo ? createDemoUser() : session?.user ?? null;

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isAdmin: profile?.role === 'admin',
        loading,
        isDemo,
        enterDemo,
        refreshProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
