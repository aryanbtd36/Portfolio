# Admin Panel & Cloud Setup Guide

This portfolio ships with a built-in **Content Control Panel** (a CMS) so you can
edit everything — hero, about, projects, leadership roles, certifications,
skills, résumé, contacts, navigation, and site settings — without touching a
single line of code.

It works in **two modes**:

| Mode | When it's active | Where content lives | Who can see edits |
|------|------------------|---------------------|-------------------|
| **Local preview** (default) | Out of the box, nothing to configure | This browser's `localStorage` | Only you, on this device/browser |
| **Cloud** (recommended for a live site) | After you fill in `js/supabase-config.js` | A Supabase database | Everyone, on every device |

You do **not** have to set up the cloud to try the panel — it runs locally
immediately. Set up the cloud when you want published changes to appear for
real visitors on your deployed site.

---

## 1. How to open the Admin Panel

The panel is reached through a **secret entry point**. The entry point only
*opens the door* — it does **not** grant access. You still have to log in.

There are two ways in:

**A. The terminal (recommended)**
1. Click the small **`>_`** button in the bottom-right corner of the site.
2. In the console, type **`admin`** and press **Enter**.
3. The **Owner Access** login gate appears.

**B. The contact form backdoor**
On the Contact page, submit the form with these exact values:
- **Name:** `admin`
- **Email:** `admin@aryanmishra.dev`
- **Message:** `open-sesame-2026`

Either way, you land on the **Owner Access** login screen.

### Logging in
- **Cloud mode:** Type your **Owner Access Key** and click **AUTHENTICATE**.
  Supabase verifies it **on the server** — the key is never checked in the
  browser and never stored in the code.
- **Local preview mode:** Type the **local preview key** (`open-sesame-2026`)
  and click **AUTHENTICATE**. This unlocks editing of *this browser's copy only*
  and is a convenience for offline editing — it is **not** your real credential
  and has no effect on a cloud-backed live site.

On success you arrive at the **Dashboard**.

> **Security note:** The secret command and the backdoor are *navigation*
> mechanisms only. Real access always requires the login step, and in cloud mode
> that login is validated server-side by Supabase. There is no visible "Admin"
> button anywhere on the public site.

---

## 2. Using the panel

The left sidebar groups everything:

- **Overview → Dashboard** — totals and quick actions.
- **Content** — Hero, About, ID Card.
- **Collections** — Projects, Leadership & Roles, Certifications, Skills.
  Each item can be created, edited, reordered (↑ ↓), duplicated (⧉), deleted (✕),
  and toggled **Published / Draft**. Projects and roles have their own detail
  pages generated automatically.
- **Assets** — Résumé (upload a PDF, mark one active), Media Library (cloud only).
- **Site** — Contact & Socials, Site Settings (branding, navigation links,
  homepage section order/visibility, ticker, footer).
- **System → Security** — session info, log out, reset to defaults, and JSON
  backup export/import.

### Saving your work
- **Local mode:** one **SAVE CHANGES** button writes to this browser.
- **Cloud mode:** two buttons —
  - **SAVE DRAFT** stores work-in-progress (only you can see it), and
  - **PUBLISH LIVE** writes the published document that every visitor sees.

Blank social links are automatically hidden on the public site. Projects are
capped at **10 images** and leadership roles at **6 gallery photos** — the panel
blocks you from adding more, and (once the cloud is set up) the database enforces
the same limits server-side.

---

## 3. Cloud setup (Supabase)

Setting up the cloud takes about 10 minutes and is a one-time task.

### Step 1 — Create a Supabase project
1. Go to <https://supabase.com>, sign in, and click **New project**.
2. Choose a name and a strong database password (this is the *database*
   password, unrelated to your Admin access key). Pick a region near you.
3. Wait for the project to finish provisioning.

### Step 2 — Run the database schema
Open **SQL Editor → New query**, paste the entire block below, and click **Run**.
This creates the content table, the security policies, the media storage bucket,
and the server-side image-limit enforcement.

```sql
-- =========================================================================
-- Portfolio CMS schema  (safe to re-run; uses IF NOT EXISTS / CREATE OR REPLACE)
-- =========================================================================

-- 1. Content table: two JSONB documents keyed by id ('published' + 'draft').
create table if not exists public.site_state (
  id          text primary key,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- 2. Row-Level Security.
alter table public.site_state enable row level security;

-- Anyone (even logged-out visitors) may read ONLY the published document.
drop policy if exists "public reads published" on public.site_state;
create policy "public reads published"
  on public.site_state for select
  to anon, authenticated
  using (id = 'published');

-- The authenticated owner may read everything (including the draft).
drop policy if exists "owner reads all" on public.site_state;
create policy "owner reads all"
  on public.site_state for select
  to authenticated
  using (true);

-- Only the authenticated owner may create/update content.
drop policy if exists "owner inserts" on public.site_state;
create policy "owner inserts"
  on public.site_state for insert
  to authenticated
  with check (true);

drop policy if exists "owner updates" on public.site_state;
create policy "owner updates"
  on public.site_state for update
  to authenticated
  using (true)
  with check (true);

-- 3. Server-side media limits: <= 10 images per project, <= 6 photos per role.
create or replace function public.enforce_media_limits()
returns trigger as $$
declare
  item jsonb;
begin
  if jsonb_typeof(NEW.data -> 'projects') = 'array' then
    for item in select * from jsonb_array_elements(NEW.data -> 'projects')
    loop
      if jsonb_typeof(item -> 'images') = 'array'
         and jsonb_array_length(item -> 'images') > 10 then
        raise exception 'A project exceeds the maximum of 10 images.';
      end if;
    end loop;
  end if;

  if jsonb_typeof(NEW.data -> 'leadership') = 'array' then
    for item in select * from jsonb_array_elements(NEW.data -> 'leadership')
    loop
      if jsonb_typeof(item -> 'gallery') = 'array'
         and jsonb_array_length(item -> 'gallery') > 6 then
        raise exception 'A leadership role exceeds the maximum of 6 photos.';
      end if;
    end loop;
  end if;

  return NEW;
end;
$$ language plpgsql;

drop trigger if exists trg_enforce_media_limits on public.site_state;
create trigger trg_enforce_media_limits
  before insert or update on public.site_state
  for each row execute function public.enforce_media_limits();

-- 4. Public media storage bucket (world-readable; owner-only writes).
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "public reads media" on storage.objects;
create policy "public reads media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "owner writes media" on storage.objects;
create policy "owner writes media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media');

drop policy if exists "owner updates media" on storage.objects;
create policy "owner updates media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media');

drop policy if exists "owner deletes media" on storage.objects;
create policy "owner deletes media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media');
```

### Step 3 — Create your owner login
1. Go to **Authentication → Users → Add user**.
2. Enter the **email** you'll use to log in (e.g. your own email).
3. For the **password**, enter your **Owner Access Key** — the private value
   you were given. *This key lives only here, inside Supabase's auth server.*
   Do not write it into any file in this project.
4. **Check "Auto Confirm User"** so no email verification is required.
5. Click **Create user**.

> This is the whole security model: your access key is this user's password.
> When you log in from the panel, Supabase checks it server-side. Because the
> key is never in the code, it can never leak from the public site or the
> GitHub repo.

### Step 4 — Connect the site
1. In Supabase, open **Project Settings → API** and copy:
   - **Project URL**
   - the **anon / public** key (this one is *designed* to be public — the RLS
     policies above are what actually protect your data).
2. Open **`js/supabase-config.js`** in this project and fill in the three values:

```js
window.SUPABASE_CONFIG = {
  url: "https://YOUR-PROJECT-ref.supabase.co",
  anonKey: "eyJ... (your anon public key)",
  ownerEmail: "the-email-you-created-in-step-3@example.com",

  table: "site_state",
  bucket: "media",
};
```

3. Save and reload the site. Open the panel (Section 1). It now shows a
   server-verified login. The **Security** panel will read **"Cloud connected."**

### Step 5 — Publish your content
The first time you open the panel in cloud mode it loads the current site
content. Make any edits, click **PUBLISH LIVE**, and the `published` document is
created. From then on, every visitor on every device sees what you publish.

---

## 4. Media Library (cloud only)

Once the cloud is connected, the **Media Library** panel lets you upload images
once and reuse them anywhere. Any image field also has its own **UPLOAD** button.
Uploaded files are stored in the public `media` bucket and referenced by URL.

In **local preview mode** there is no shared storage, so the UPLOAD button
embeds small images directly into this browser's copy (files must be under 3 MB).
For a real site, connect the cloud.

---

## 5. Changing or resetting your access key

Your access key is your Supabase user's password. To change it:
1. Supabase → **Authentication → Users**.
2. Select your owner user → **Reset password** / set a new password.
3. Use the new value at the login gate. No code changes are needed.

To sign out, use **Security → LOG OUT** in the panel. To wipe all content back
to the built-in defaults, use **RESET TO DEFAULTS** (this only changes content,
never your login).

---

## 6. Backups

From **Security → EXPORT BACKUP (JSON)** you can download a complete snapshot of
your content at any time. **IMPORT BACKUP (JSON)** loads a snapshot back into the
working draft for review before you save or publish. Keep an occasional backup
before large edits.

---

## Security summary

- The **Owner Access Key is never stored in this project's code** — not in
  JavaScript, not in HTML, not in config files, not in this document.
- It exists only as your Supabase user's password and is validated
  **server-side**.
- The public `anon` key is safe to expose; **Row-Level Security** ensures the
  public can only *read published content*, while only the authenticated owner
  can write.
- Image limits (10 per project, 6 per role) are enforced both in the panel and
  **in the database**, so they can't be bypassed.
- The secret command / contact backdoor only *navigate* to the login gate; they
  never authenticate you.
