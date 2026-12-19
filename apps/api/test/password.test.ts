import { equal, match, notEqual } from 'node:assert/strict';
import { test } from 'node:test';
import { hashPassword, verifyPassword } from '../src/common/security/password';

test('password hashing uses Argon2id and independently generated salts', async () => {
  const password = 'test password for the password helper';
  const first = await hashPassword(password);
  const second = await hashPassword(password);
  match(first, /^\$argon2id\$/);
  notEqual(first, second);
  equal(await verifyPassword(first, password), true);
  equal(await verifyPassword(first, 'different password'), false);
});
