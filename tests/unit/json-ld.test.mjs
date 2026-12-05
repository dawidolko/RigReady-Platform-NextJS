/*
 * Unit tests for the JSON-LD serializer: a value that tries to close the
 * script element stays inside it, and the escaped text parses back to the
 * same data.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serializeJsonLd } from '../../src/lib/json-ld.ts';

const separators = String.fromCharCode(0x2028, 0x2029);
const hostile = `</script><script>alert(1)</script> & ${separators}`;

test('a value cannot close the script element', () => {
  const text = serializeJsonLd({ '@type': 'VideoGame', name: hostile });
  assert.doesNotMatch(text, /<\/script/i);
  assert.doesNotMatch(text, /[<>&]/);
  assert.equal(
    [...separators].some((char) => text.includes(char)),
    false,
  );
});

test('the escaped text parses back to the same value', () => {
  assert.deepEqual(JSON.parse(serializeJsonLd({ name: hostile })), { name: hostile });
});
