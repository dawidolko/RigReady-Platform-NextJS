/*
 * Unit tests for the post-build HTML injection: text that holds $&, $', $` or
 * $1 is inserted literally and never splices other parts of the page into it.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { insertAfter } from '../../.tools/scripts/lib/inject.mjs';

test('replacement patterns are inserted literally', () => {
  const page = '<html><head><title>x</title></head><body></body></html>';
  const tag = `<meta name="note" content="Wiedźmin $' and $& and $\` and $1"/>`;
  const html = insertAfter(page, '<head>', tag);
  assert.equal(html, `<html><head>${tag}<title>x</title></head><body></body></html>`);
  assert.equal(html.match(/<head>/g).length, 1);
});
