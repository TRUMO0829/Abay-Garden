import "server-only";

/** Админ нэвтрэлтэд хэрэгтэй нийтийн түлхүүр (URL + anon/publishable) тохируулсан эсэх. */
export const isSupabaseAuthConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
