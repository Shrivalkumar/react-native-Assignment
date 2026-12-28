import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toProfileView, isNetworkAuthError } from '../src/lib/profile.ts';

test('uses metadata full_name for name + initials', () => {
  const p = toProfileView({ email: 'asha@college.edu', user_metadata: { full_name: ' Asha Rao ' }, created_at: '2026-12-28T10:00:00Z' });
  assert.equal(p.fullName, 'Asha Rao'); assert.equal(p.initials, 'AR'); assert.match(p.memberSince, /2026/);
});
test('missing metadata/date fall back safely', () => {
  const p = toProfileView({ email: 'ravi.k@college.edu', user_metadata: {}, created_at: undefined });
  assert.equal(p.fullName, 'CampusStore student'); assert.equal(p.initials, 'RK'); assert.equal(p.memberSince, 'Unknown');
  const q = toProfileView({ user_metadata: { full_name: 42 }, created_at: 'not-a-date' });
  assert.equal(q.email, 'No email on file'); assert.equal(q.initials, '?'); assert.equal(q.memberSince, 'Unknown');
});
test('network vs invalid-session errors are distinguished', () => {
  assert.equal(isNetworkAuthError({ name: 'AuthRetryableFetchError', message: 'Failed to fetch' }), true);
  assert.equal(isNetworkAuthError({ name: 'AuthApiError', message: 'invalid JWT', status: 403 }), false);
});
