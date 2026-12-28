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
