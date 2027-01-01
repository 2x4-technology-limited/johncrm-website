import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('keeps the 85rem content container separate from the full-width header', async () => {
  const source = await readFile(new URL('../src/app/App.tsx', import.meta.url), 'utf8');

  assert.equal(
    (source.match(/max-w-\[85rem\]/g) ?? []).length,
    6,
    'expected the page sections, showcase, and footer to share the 85rem container',
  );
  assert.doesNotMatch(source.slice(source.indexOf('<header'), source.indexOf('</header>')), /max-w-\[85rem\]/);
  assert.doesNotMatch(source, /max-w-7xl/);
});
