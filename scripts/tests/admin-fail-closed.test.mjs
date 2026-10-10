import test from 'node:test';
import assert from 'node:assert/strict';

function validateAuthConfig(env) {
  const isProd = env.NODE_ENV === 'production';
  if (!isProd) {
    return {
      allowed: true,
      secret: env.ADMIN_SESSION_SECRET || 'kryptic-studio-secure-admin-secret-key-32chars',
      password: env.ADMIN_PASSWORD || 'KrypticStudio2025!',
    };
  }

  const secret = env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    return {
      allowed: false,
      error: 'ADMIN_SESSION_SECRET is missing or under 32 characters in production.',
    };
  }

  const password = env.ADMIN_PASSWORD;
  if (!password) {
    return {
      allowed: false,
      error: 'ADMIN_PASSWORD is missing in production.',
    };
  }

  return { allowed: true, secret, password };
}

test('Admin Auth: dev environment allows default fallbacks', () => {
  const devConfig = validateAuthConfig({ NODE_ENV: 'development' });
  assert.equal(devConfig.allowed, true);
  assert.equal(devConfig.secret, 'kryptic-studio-secure-admin-secret-key-32chars');
  assert.equal(devConfig.password, 'KrypticStudio2025!');
});

test('Admin Auth: production fails closed when secrets are missing or under 32 characters', () => {
  // 1. Missing secret entirely
  const noSecret = validateAuthConfig({
    NODE_ENV: 'production',
    ADMIN_PASSWORD: 'SecureProdPassword123!',
  });
  assert.equal(noSecret.allowed, false);
  assert.match(noSecret.error, /under 32 characters/);

  // 2. Secret under 32 characters
  const shortSecret = validateAuthConfig({
    NODE_ENV: 'production',
    ADMIN_SESSION_SECRET: 'short-secret-only-24-chr',
    ADMIN_PASSWORD: 'SecureProdPassword123!',
  });
  assert.equal(shortSecret.allowed, false);
  assert.match(shortSecret.error, /under 32 characters/);

  // 3. Missing password
  const noPassword = validateAuthConfig({
    NODE_ENV: 'production',
    ADMIN_SESSION_SECRET: 'super-secure-production-secret-key-32-chars-long!',
  });
  assert.equal(noPassword.allowed, false);
  assert.match(noPassword.error, /ADMIN_PASSWORD is missing/);

  // 4. Properly configured production environment
  const validProd = validateAuthConfig({
    NODE_ENV: 'production',
    ADMIN_SESSION_SECRET: 'super-secure-production-secret-key-32-chars-long!',
    ADMIN_PASSWORD: 'SecureProdPassword123!',
  });
  assert.equal(validProd.allowed, true);
  assert.equal(validProd.password, 'SecureProdPassword123!');
});
