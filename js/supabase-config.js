/**
 * =========================================================================
 * SUPABASE CONFIGURATION  (optional cloud backend)
 * -------------------------------------------------------------------------
 * The portfolio runs 100% on localStorage out of the box. Fill in the three
 * values below to upgrade to a shared cloud backend (Supabase) so that:
 *   - content you publish from the Admin Panel is visible to EVERY visitor,
 *     from any device, without editing source code, and
 *   - owner authentication is validated SERVER-SIDE (never in this file).
 *
 * WHERE TO GET THESE VALUES
 *   Supabase Dashboard → Project Settings → API
 *     • url      → "Project URL"        (e.g. https://abcd1234.supabase.co)
 *     • anonKey  → "anon / public" key  (safe to expose; Row-Level Security
 *                                        protects all writes on the server)
 *   ownerEmail → the email of the single admin user you create in
 *                Supabase → Authentication → Users. Its PASSWORD is your
 *                private Owner Access Key — it lives only in Supabase, never
 *                here and never anywhere else in the codebase.
 *
 * SECURITY NOTES
 *   - The anon key is DESIGNED to be public. It only grants the permissions
 *     your RLS policies allow (public can read published content; only the
 *     authenticated owner can write). See SETUP-ADMIN.md.
 *   - Do NOT put the Owner Access Key (the account password) in this file or
 *     anywhere in client-side code. It is entered at login time and checked
 *     by Supabase's auth server.
 *
 * Leave the strings empty to stay in local-only mode.
 * =========================================================================
 */
window.SUPABASE_CONFIG = {
  url: "https://ywqngtlhhgcinqfbwsbq.supabase.co",
  anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl3cW5ndGxoaGdjaW5xZmJ3c2JxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc2NzA1MjksImV4cCI6MjEwMzI0NjUyOX0.GZuGhKJrwZHdOhH2nPhABzf1V5-BHGx1X2LBDWPXqYk",
  ownerEmail: "aryanmishra8113@gmail.com",

  // Table + bucket names (only change if you renamed them in SETUP-ADMIN.md).
  table: "site_state",
  bucket: "media",
};
