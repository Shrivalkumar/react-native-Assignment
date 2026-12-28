import type { User } from '@supabase/supabase-js';

export type ProfileView = {
  fullName: string;
  email: string;
  initials: string;
  memberSince: string;
};

// Display-only values. user_metadata can be edited by the user, so it is never used for authorization.
export function toProfileView(user: User): ProfileView {
  const rawName = typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name.trim() : '';
  const email = user.email ?? 'No email on file';
  const fullName = rawName || 'CampusStore student';
  const source = rawName || (user.email ?? '').split('@')[0] || '?';
  const initials =
    source
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]!.toUpperCase())
      .join('') || '?';

  const created = user.created_at ? new Date(user.created_at) : null;
  const memberSince =
    created && !Number.isNaN(created.getTime())
      ? created.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
      : 'Unknown';

  return { fullName, email, initials, memberSince };
}

// Network failures get Retry; anything else from getUser means the session can't be trusted.
export const isNetworkAuthError = (error: { name?: string; message?: string; status?: number }) =>
  error.name === 'AuthRetryableFetchError' ||
  /failed to fetch|network request failed|network ?error|load failed/i.test(error.message ?? '') ||
  error.status === 0;
