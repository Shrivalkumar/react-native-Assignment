export type AuthMode = 'signup' | 'signin';

export type AuthForm = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthErrors = Partial<Record<keyof AuthForm, string>>;

export const MIN_PASSWORD_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Name and email are trimmed; the password is used exactly as typed (never trimmed or altered).
export function validateAuthForm(mode: AuthMode, form: AuthForm): AuthErrors {
  const errors: AuthErrors = {};
  const email = form.email.trim();

  if (mode === 'signup' && !form.fullName.trim()) errors.fullName = 'Enter your full name.';

  if (!email) errors.email = 'Enter your email address.';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email, like name@college.edu.';

  if (!form.password) errors.password = 'Enter your password.';
  else if (mode === 'signup' && form.password.length < MIN_PASSWORD_LENGTH)
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;

  if (mode === 'signup') {
    if (!form.confirmPassword) errors.confirmPassword = 'Confirm your password.';
    else if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}
