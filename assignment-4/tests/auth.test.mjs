import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateAuthForm } from '../src/lib/authValidation.ts';

const f = (o) => ({ fullName: '', email: '', password: '', confirmPassword: '', ...o });
const ok = f({ fullName: ' Asha Rao ', email: ' asha@college.edu ', password: 'secret123', confirmPassword: 'secret123' });

test('blank submission is blocked in both modes', () => {
  assert.deepEqual(Object.keys(validateAuthForm('signup', f({}))).sort(), ['confirmPassword', 'email', 'fullName', 'password']);
  assert.deepEqual(Object.keys(validateAuthForm('signin', f({}))).sort(), ['email', 'password']);
});
test('malformed emails are blocked', () => {
  for (const email of ['asha', 'asha@', '@college.edu', 'asha@college', 'a sha@college.edu'])
    assert.ok(validateAuthForm('signin', f({ email, password: 'x' })).email, email);
});
test('signup: short and mismatched passwords are blocked; 8 chars passes', () => {
  assert.ok(validateAuthForm('signup', { ...ok, password: 'short12', confirmPassword: 'short12' }).password);
  assert.ok(validateAuthForm('signup', { ...ok, confirmPassword: 'secret124' }).confirmPassword);
  assert.deepEqual(validateAuthForm('signup', { ...ok, password: '12345678', confirmPassword: '12345678' }), {});
});
test('sign-in never asks for name/confirmation or a minimum length', () => {
  assert.deepEqual(validateAuthForm('signin', f({ email: 'a@b.co', password: 'x' })), {});
});
test('name/email are trimmed, the password is not', () => {
  assert.deepEqual(validateAuthForm('signup', ok), {});
  assert.ok(validateAuthForm('signup', { ...ok, confirmPassword: 'secret123 ' }).confirmPassword, 'trailing space counts');
});
