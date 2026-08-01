import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { isSupabaseConfigured, supabase } from "../services/supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadProfile = useCallback(async (user) => {
    if (!user || !supabase) {
      setProfile(null);
      return null;
    }
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    if (error) {
      setProfile(null);
      throw error;
    }
    setProfile(data);
    return data;
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
        return loadProfile(data.session?.user);
      })
      .finally(() => setLoading(false));
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setLoading(true);
        setSession(nextSession);
        window.setTimeout(() => {
          loadProfile(nextSession?.user).finally(() => setLoading(false));
        }, 0);
      },
    );
    return () => listener.subscription.unsubscribe();
  }, [loadProfile]);

  const signIn = useCallback(async (email, password) => {
    if (!supabase) throw new Error("Supabase belum dikonfigurasi.");
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      setSession(data.session);
      const accountProfile = await loadProfile(data.user);
      return { ...data, profile: accountProfile };
    } finally {
      setLoading(false);
    }
  }, [loadProfile]);

  const signUp = useCallback(async ({ fullName, email, phone, password }) => {
    if (!supabase) throw new Error("Supabase belum dikonfigurasi.");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone } },
    });
    if (error) throw error;
    return data;
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      await supabase.auth.signOut();
      setSession(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (values) => {
    if (!supabase || !session?.user) throw new Error("Sesi tidak ditemukan.");
    const { data, error } = await supabase
      .from("profiles")
      .update(values)
      .eq("id", session.user.id)
      .select()
      .single();
    if (error) throw error;
    setProfile(data);
    return data;
  }, [session?.user]);

  const refreshProfile = useCallback(
    () => loadProfile(session?.user),
    [loadProfile, session?.user],
  );

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      loading,
      isAdmin: profile?.role === "admin",
      signIn,
      signUp,
      signOut,
      updateProfile,
      refreshProfile,
    }),
    [
      session,
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
