import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = new URL('../../', import.meta.url);

function sourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.[cm]?[jt]sx?$/.test(entry.name) ? [path] : [];
  });
}

test('Footer email link uses the shared public contact destination', () => {
  const footer = readFileSync(new URL('sections/Footer.tsx', projectRoot), 'utf8');
  const emailLink = footer.match(/name: 'Email \/ Direct',[\s\S]*?ariaLabel:/)?.[0];

  assert.ok(emailLink, 'Footer keeps its direct contact link');
  assert.ok(
    emailLink.includes('url: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SITE_CONFIG.contactEmail)}`'),
    'Footer uses the URL-encoded public contact configuration'
  );
  assert.equal(/mailto:|[\w.+%-]+@[\w.-]+\.[A-Za-z]+/.test(emailLink), false, 'Footer does not hardcode an email address');
});

test('Client modules do not access private admin email configuration', () => {
  for (const directory of ['app', 'components', 'sections', 'lib']) {
    for (const path of sourceFiles(fileURLToPath(new URL(directory, projectRoot)))) {
      const source = readFileSync(path, 'utf8');
      assert.equal(/NEXT_PUBLIC_[A-Z_]*ADMIN_EMAIL/.test(source), false, 'Admin email has no public environment alias');
      if (!/^\s*['"]use client['"]/.test(source)) continue;
      assert.equal(/\bADMIN_EMAIL\b/.test(source), false, 'Client components do not reference the admin email');
      assert.equal(/['"][^'"]*lib\/admin\/auth['"]/.test(source), false, 'Client components do not import admin authentication');
    }
  }

  const config = readFileSync(new URL('next.config.mjs', projectRoot), 'utf8');
  assert.equal(/\bADMIN_EMAIL\b/.test(config), false, 'Next configuration does not inline the private admin email');
});
