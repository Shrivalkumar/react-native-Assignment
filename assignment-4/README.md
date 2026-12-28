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
