import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { computeCare } from '@/lib/care-engine';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

// ===== OFFLINE DEMO ACCOUNT (only under `npm run dev`). Remove after the presentation. =====
const DEMO = import.meta.env.DEV;
const demoUser = { id: 'demo', email: 'demo@localhost', user_metadata: { full_name: 'Laasya (demo)' }, app_metadata: {}, aud: 'demo', created_at: '' } as unknown as User;
const KEY = 'care-demo-db';
type Row = Record<string, unknown>;

function seed(): Record<string, Row[]> {
  // Sample past days (activity, sleep, fatigue, stress) using the real score formula.
  const days = [[7,5,3,3],[8,5,4,3],[8,4,4,4],[9,4,4,4],[9,4,5,4],[10,3,5,5]];
  let previous = 0;
  const daily_recovery = days.map(([activity_load, sleep_score, fatigue_level, stress_level], i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days.length - i));
    const date = d.toLocaleDateString('en-CA');
    const input = { activity_load, sleep_score, fatigue_level, stress_level };
    const result = computeCare(input, previous);
    previous = result.care_score;
    return { id: date, user_id: 'demo', date, ...input, daily_burden: result.daily_burden, care_score: result.care_score, activity_type: 'general', created_at: date };
  });
  return { daily_recovery, profiles: [{ id: 'demo', user_id: 'demo', full_name: 'Laasya (demo)' }] };
}

let db: Record<string, Row[]> | null = null;
function load() {
  if (db) return db;
  try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { db = null; }
  return (db ||= seed());
}

// A small stand-in for supabase.from(), backed by the browser.
function fakeFrom(table: string) {
  const filters: [string, unknown][] = [];
  let action: 'select' | 'write' | 'update' | 'delete' = 'select';
  let payload: Row[] = [];
  let one = false;
  const run = () => {
    const all = load();
    const rows = (all[table] ||= []);
    const match = (r: Row) => filters.every(([k, v]) => r[k] === v);
    if (action === 'write') payload.forEach(p => {
      const old = rows.find(r => r.user_id === p.user_id && r.date === p.date);
      if (old) Object.assign(old, p); else rows.push({ id: String(Date.now()) + Math.random(), ...p });
    });
    if (action === 'update') rows.filter(match).forEach(r => Object.assign(r, payload[0]));
    if (action === 'delete') all[table] = rows.filter(r => !match(r));
    if (action !== 'select') { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* ignore */ } }
    const out = rows.filter(match).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    return { data: one ? (out[0] ?? null) : out, error: null };
  };
  const q: Record<string, unknown> = new Proxy({}, {
    get: (_t, name: string) => {
      if (name === 'then') return (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) => Promise.resolve().then(run).then(ok, bad);
      return (...args: unknown[]) => {
        if (name === 'eq') filters.push([args[0] as string, args[1]]);
        if (name === 'insert' || name === 'upsert') { action = 'write'; payload = ([] as Row[]).concat(args[0] as Row); }
        if (name === 'update') { action = 'update'; payload = [args[0] as Row]; }
        if (name === 'delete') action = 'delete';
        if (name === 'single' || name === 'maybeSingle') one = true;
        return q;
      };
    },
  });
  return q;
}
if (DEMO) (supabase as unknown as { from: typeof fakeFrom }).from = fakeFrom;
// ===== END OFFLINE DEMO =====

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(DEMO ? demoUser : null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(!DEMO);

  useEffect(() => {
    if (DEMO) return;

    // Set up auth state listener BEFORE checking session
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: 'https://careprod.netlify.app',
        data: {
          full_name: fullName,
        },
      },
    });
    return { error };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { error };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}