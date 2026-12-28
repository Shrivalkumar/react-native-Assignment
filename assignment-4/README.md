# CampusStore — Set 4: Authentication and profile (A16–A20)

Continues from [`../assignment-3`](../assignment-3) (A11–A15 cart). Adds Supabase Auth: signup/sign-in, a
protected profile, session persistence and logout. The catalogue stays browsable without signing in.
Milestones are tagged `assignment-16` … `assignment-20`.

```bash
npm install && cp .env.example .env   # publishable key only
npx expo start --clear
npx tsc --noEmit && npm run test:cart # type-check + cart/validation tests
```

Evidence: Playwright on the Expo web build (390 × 844) + iOS simulator (Expo Go). Clips in `docs/demo/`.

---

## A16 — Signup / sign-in form

- [`src/app/signup.tsx`](src/app/signup.tsx): Sign up / Sign in segmented switch. Signup = full name, email,
  password, confirm; sign-in = email, password. All inputs are controlled; passwords use `secureTextEntry`;
  email uses `keyboardType="email-address"` with `autoCapitalize="none"`.
- `KeyboardAvoidingView` + `ScrollView` (`keyboardShouldPersistTaps="handled"`) keep the submit button reachable on small screens.
- [`src/lib/authValidation.ts`](src/lib/authValidation.ts): required fields, email format, ≥ 8 characters and a matching
  confirmation (signup only). Name and email are trimmed; **the password is never trimmed**.
- Errors are shown per field (`accessibilityRole="alert"`). Switching mode clears the passwords, errors and notice.
- A valid submit shows only a local "Form looks good…" message. **Nobody is signed in.**
- The Home header **👤 Account** button opens the form; **‹ Back** returns.

| Case | Observed (web) |
|---|---|
| Blank submit | 4 errors (name, email, password, confirm) ✅ |
| `asha@college`, `short`, mismatch | "Enter a valid email…", "Use at least 8 characters.", "Passwords do not match." ✅ |
| Switch to sign-in | errors `none`, password `""`, no confirm field; input `type=password` ✅ |
| Valid forms | local message only ✅ · `tests/auth.test.mjs` 5/5 boundary tests ✅ |

| Blank | Invalid | Mode switch | Valid |
|---|---|---|---|
| ![](docs/screenshots/a16-01-blank-blocked.png) | ![](docs/screenshots/a16-02-malformed-short-mismatch.png) | ![](docs/screenshots/a16-03-switch-clears-password.png) | ![](docs/screenshots/a16-04-valid-local-message.png) |

---

## A17 — Supabase Auth

- Reuses [`utils/supabase.ts`](utils/supabase.ts) (URL + **publishable** key from `.env`). If the client is missing,
  the form shows the config message instead of calling the server. No secret/service-role key is in the app.
- Signup → `supabase.auth.signUp({ email, password, options: { data: { full_name } } })`;
  sign-in → `signInWithPassword`. Passwords go only to Supabase Auth, never into our tables.
- A `useRef` in-flight guard + `disabled` button + spinner ("Signing in…") block duplicate submits.
  `try/catch/finally` catches thrown network errors. Passwords are cleared after each completed response.
- **Only `data.session` counts as signed in** → `router.replace('/profile')` (a placeholder until A18).
  A user with no session (email confirmation on) gets a "no session created, confirm your email" notice and stays on the form.

| Case | Observed |
|---|---|
| 3 taps while pending | **1** `POST /auth/v1/token` request; button shows "Signing in…" ✅ |
| Wrong password | "Email or password is incorrect.", stays on `/signup` ✅ |
| Offline (auth requests aborted) | "You appear to be offline…", stays on `/signup` ✅ |
| Logs | Console checked: no password, `access_token` or `refresh_token` ✅ |
| New account appears in the dashboard + session opens profile | ⏳ **To test by student.** This dev project has *Confirm email* ON, so signup returns no session. Disable it in a dev project (or create a user with *Auto Confirm*) to record this. |

| Pending | Wrong password | Offline |
|---|---|---|
| ![](docs/screenshots/a17-01-pending-disabled.png) | ![](docs/screenshots/a17-02-wrong-password.png) | ![](docs/screenshots/a17-03-offline.png) |

---

## A18 — Protected profile

- The Home 👤 button now opens [`src/app/profile.tsx`](src/app/profile.tsx). While checking, it shows only "Checking your session…".
- `getSession()` → no session ⇒ `router.replace('/signup')`. With a session ⇒ `getUser()` (server-verified) ⇒ the profile.
- The profile shows `user_metadata.full_name`, email, initials and the creation date, with safe fallbacks
  ([`src/lib/profile.ts`](src/lib/profile.ts)): "CampusStore student", initials from the email, "Unknown" date.
  Metadata is **display only**; authorization is RLS on the server, not this screen.
- Distinct states: missing config, **network error → Retry**, **invalid/expired session → Sign In**. Each re-check
  first resets to `checking`, so a previous user's data is never shown. An `isActive` cleanup flag stops updates after unmount.

| Case | Observed |
|---|---|
| Guest taps 👤 | Only "Checking your session…" seen, then `/signup` ✅ |
| Missing metadata / bad date | `tests/profile.test.mjs`: fallbacks ✅ |
| Network vs invalid session | test ✅; on-device runs in A19 (needs a stored session) |
| Signed-in account shows its own name/email | ⏳ to test by student (Confirm email is ON in this project) |

![](docs/screenshots/a18-01-guest-redirected-to-signup.png)

---

## A19 — Session persistence and logout

- [`utils/supabase.ts`](utils/supabase.ts): `storage: AsyncStorage` on native (the SDK's adapter; web uses the SDK
  default `localStorage`), `persistSession: true`, `autoRefreshToken: true`. The app never writes tokens or passwords itself.
- [`src/app/_layout.tsx`](src/app/_layout.tsx): an `AppState` listener calls `startAutoRefresh` in the foreground and
  `stopAutoRefresh` in the background (native only); the listener is removed on cleanup.
- Profile → **Log out**: `signOut({ scope: 'local' })`, disabled while pending, clears the basket, then `replace('/signup')`.
  `CartProvider` also clears the basket on any `SIGNED_OUT` auth event.
- The profile re-checks the session on **every focus** (`useFocusEffect`), so Back or a deep link can't show old data.
- **Bug found + fixed:** when the logout request failed (offline), supabase-js still removed the local session, but the
  screen said "still signed in". It now re-checks `getSession()` after an error: if no session remains, logout completes;
  the error is shown only if a session really remains.
- **Session persistence ≠ cart persistence:** the session is stored by the SDK, but the basket is in memory and resets on
  a restart. Classroom AsyncStorage is unencrypted. That's fine for a dev project, but it isn't a full production
  security setup (that would need secure storage, device protections, short token lifetimes, etc.).

Tests on web. *Signed-in* cases use **mocked Auth responses** (Playwright fulfils `/auth/v1/user`/`logout` with test users
A and B), because Confirm email is ON in this project. The invalid-session case uses the **real** server.

| Case | Observed |
|---|---|
| Fake/expired token in storage → profile | real server rejects → "Please sign in again" + Sign In ✅ |
| Offline profile → Retry after reconnect | "Couldn't reach CampusStore" + Retry → profile loads ✅ |
| Reload (restart) | session read back from storage; profile still shows user A ✅ |
| Log out with basket `2 items ₹120` | → `/signup`, storage cleared, Back → Home **bar hidden**, guest catalogue loads ✅ |
| Deep link `/profile` after logout | → `/signup` ✅ |
| Second account (B, no name metadata) | shows only "CampusStore student / student.b@…" ✅ |
| Logout while server unreachable | local session still ended → `/signup`; no false "signed out" or "still signed in" claim ✅ |
| Real accounts: close/reopen app on device, two real users | ⏳ to test by student once test accounts exist |

| Invalid session | Offline | User A | Offline logout | After logout | User B |
|---|---|---|---|---|---|
| ![](docs/screenshots/a19-01-invalid-session.png) | ![](docs/screenshots/a19-02-offline-retry.png) | ![](docs/screenshots/a19-03-profile-user-a.png) | ![](docs/screenshots/a19-04-offline-logout-ends-local-session.png) | ![](docs/screenshots/a19-05-after-logout-basket-cleared.png) | ![](docs/screenshots/a19-06-profile-user-b.png) |

Demo: [`docs/demo/a19-session-logout.webm`](docs/demo/a19-session-logout.webm)
